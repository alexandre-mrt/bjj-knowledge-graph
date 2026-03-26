import type { Subscription } from "@supabase/supabase-js";
import { getLearnedTechniques, markLearned, unmarkLearned } from "../learning/learning-store";
import { getCurrentUser, onAuthStateChange } from "./auth";
import { isSupabaseConfigured } from "./client";
import {
	fetchLearnedTechniques,
	markTechniqueLearned,
	syncLearnedTechniques,
	unmarkTechniqueLearned,
} from "./sync";

export type SyncStatus = "idle" | "syncing" | "error" | "offline";

const DEBOUNCE_MS = 500;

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

function localToSyncFormat(): ReadonlyArray<{
	readonly techniqueId: string;
	readonly confidenceLevel?: number;
	readonly notes?: string;
}> {
	const learned = getLearnedTechniques();
	return Array.from(learned.entries()).map(([id, entry]) => ({
		techniqueId: id,
		confidenceLevel: entry.confidence,
	}));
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
		const localData = localToSyncFormat();
		const cloudData = await syncLearnedTechniques(localData);

		if (cloudData) {
			// Merge cloud data back into learning-store (cloud wins)
			for (const ct of cloudData) {
				markLearned(ct.techniqueId, ct.confidenceLevel);
			}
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
			// Merge cloud → local (cloud wins)
			for (const ct of cloudData) {
				markLearned(ct.techniqueId, ct.confidenceLevel);
			}
			// Push local-only entries to cloud
			const localData = localToSyncFormat();
			if (localData.length > 0) {
				await syncLearnedTechniques(localData);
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

	getCurrentUser()
		.then((user) => {
			if (user) {
				performSync();
			}
		})
		.catch(console.error);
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
	if (!isSupabaseConfigured()) return;

	if (debounceTimer) clearTimeout(debounceTimer);
	debounceTimer = setTimeout(() => {
		getCurrentUser()
			.then((user) => {
				if (user) {
					setStatus("syncing");
					markTechniqueLearned(techniqueId, confidence)
						.then(() => setStatus("idle"))
						.catch(() => setStatus("error"));
				}
			})
			.catch(console.error);
	}, DEBOUNCE_MS);
}

export function syncAfterUnlearn(techniqueId: string): void {
	if (!isSupabaseConfigured()) return;

	if (debounceTimer) clearTimeout(debounceTimer);
	debounceTimer = setTimeout(() => {
		getCurrentUser()
			.then((user) => {
				if (user) {
					setStatus("syncing");
					unmarkTechniqueLearned(techniqueId)
						.then(() => setStatus("idle"))
						.catch(() => setStatus("error"));
				}
			})
			.catch(console.error);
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
