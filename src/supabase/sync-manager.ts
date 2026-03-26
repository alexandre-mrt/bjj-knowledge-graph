import type { Subscription } from "@supabase/supabase-js";
import { getCurrentUser, onAuthStateChange } from "./auth";
import { isSupabaseConfigured } from "./client";
import {
	type LearnedTechnique,
	fetchLearnedTechniques,
	markTechniqueLearned,
	syncLearnedTechniques,
	unmarkTechniqueLearned,
} from "./sync";

export type SyncStatus = "idle" | "syncing" | "error" | "offline";

const LEARNED_STORAGE_KEY = "bjj-kg-learned";
const DEBOUNCE_MS = 500;

interface LocalLearnedEntry {
	readonly techniqueId: string;
	readonly confidenceLevel: number;
	readonly notes?: string;
}

type StatusCallback = (status: SyncStatus) => void;

let currentStatus: SyncStatus = "idle";
const statusListeners: Set<StatusCallback> = new Set();
let authSubscription: Subscription | null = null;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

function setStatus(status: SyncStatus): void {
	if (status === currentStatus) return;
	currentStatus = status;
	for (const cb of statusListeners) {
		cb(status);
	}
}

function loadLocalLearned(): ReadonlyArray<LocalLearnedEntry> {
	try {
		const raw = localStorage.getItem(LEARNED_STORAGE_KEY);
		if (!raw) return [];
		return JSON.parse(raw) as ReadonlyArray<LocalLearnedEntry>;
	} catch {
		return [];
	}
}

function saveLocalLearned(entries: ReadonlyArray<LocalLearnedEntry>): void {
	localStorage.setItem(LEARNED_STORAGE_KEY, JSON.stringify(entries));
}

function mergeCloudIntoLocal(
	cloud: ReadonlyArray<LearnedTechnique>,
): ReadonlyArray<LocalLearnedEntry> {
	const local = loadLocalLearned();
	const merged = new Map<string, LocalLearnedEntry>();

	// Local entries first
	for (const entry of local) {
		merged.set(entry.techniqueId, entry);
	}

	// Cloud wins on conflicts
	for (const ct of cloud) {
		merged.set(ct.techniqueId, {
			techniqueId: ct.techniqueId,
			confidenceLevel: ct.confidenceLevel,
			notes: ct.notes ?? undefined,
		});
	}

	const result = Array.from(merged.values());
	saveLocalLearned(result);
	return result;
}

async function performSync(): Promise<void> {
	if (!isSupabaseConfigured()) return;

	const user = await getCurrentUser();
	if (!user) {
		setStatus("idle");
		return;
	}

	setStatus("syncing");

	try {
		const localData = loadLocalLearned();
		const cloudData = await syncLearnedTechniques(localData);

		if (cloudData) {
			mergeCloudIntoLocal(cloudData);
			setStatus("idle");
		} else {
			setStatus("error");
		}
	} catch (err) {
		console.error("Sync failed:", err);
		setStatus("error");
	}
}

async function handleLogin(): Promise<void> {
	setStatus("syncing");

	try {
		const cloudData = await fetchLearnedTechniques();
		if (cloudData) {
			const local = loadLocalLearned();
			mergeCloudIntoLocal(cloudData);

			// Push local-only entries to cloud
			if (local.length > 0) {
				await syncLearnedTechniques(local);
			}
			setStatus("idle");
		} else {
			setStatus("error");
		}
	} catch (err) {
		console.error("Login sync failed:", err);
		setStatus("error");
	}
}

function handleLogout(): void {
	// Keep localStorage data, just reset sync status
	setStatus("idle");
}

export function initSyncManager(): void {
	if (!isSupabaseConfigured()) return;

	authSubscription = onAuthStateChange((event) => {
		if (event === "SIGNED_IN") {
			handleLogin();
		} else if (event === "SIGNED_OUT") {
			handleLogout();
		}
	});

	// Check if already logged in
	getCurrentUser().then((user) => {
		if (user) {
			performSync();
		}
	});
}

export function getSyncStatus(): SyncStatus {
	return currentStatus;
}

export function onSyncStatusChange(cb: StatusCallback): () => void {
	statusListeners.add(cb);
	return () => {
		statusListeners.delete(cb);
	};
}

export async function triggerSync(): Promise<void> {
	await performSync();
}

export function syncAfterLearn(techniqueId: string, confidence: number): void {
	// Update localStorage immediately
	const local = loadLocalLearned();
	const updated = [
		...local.filter((e) => e.techniqueId !== techniqueId),
		{ techniqueId, confidenceLevel: confidence },
	];
	saveLocalLearned(updated);

	// Debounced cloud sync
	if (!isSupabaseConfigured()) return;

	if (debounceTimer) clearTimeout(debounceTimer);
	debounceTimer = setTimeout(() => {
		getCurrentUser().then((user) => {
			if (user) {
				setStatus("syncing");
				markTechniqueLearned(techniqueId, confidence)
					.then(() => setStatus("idle"))
					.catch(() => setStatus("error"));
			}
		});
	}, DEBOUNCE_MS);
}

export function syncAfterUnlearn(techniqueId: string): void {
	// Update localStorage immediately
	const local = loadLocalLearned();
	const updated = local.filter((e) => e.techniqueId !== techniqueId);
	saveLocalLearned(updated);

	// Debounced cloud sync
	if (!isSupabaseConfigured()) return;

	if (debounceTimer) clearTimeout(debounceTimer);
	debounceTimer = setTimeout(() => {
		getCurrentUser().then((user) => {
			if (user) {
				setStatus("syncing");
				unmarkTechniqueLearned(techniqueId)
					.then(() => setStatus("idle"))
					.catch(() => setStatus("error"));
			}
		});
	}, DEBOUNCE_MS);
}

export function destroySyncManager(): void {
	if (authSubscription) {
		authSubscription.unsubscribe();
		authSubscription = null;
	}
	if (debounceTimer) {
		clearTimeout(debounceTimer);
		debounceTimer = null;
	}
	statusListeners.clear();
	currentStatus = "idle";
}
