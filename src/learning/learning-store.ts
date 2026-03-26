export type ExperienceLevel = "beginner" | "intermediate" | "advanced" | "expert";

export interface LearnedEntry {
	readonly confidence: number;
	readonly learnedAt: number;
}

interface StoredData {
	readonly techniques: Record<string, LearnedEntry>;
	readonly experienceLevel: ExperienceLevel;
}

const STORAGE_KEY = "bjj-learned-techniques";
const MIN_CONFIDENCE = 1;
const MAX_CONFIDENCE = 5;
const DEFAULT_CONFIDENCE = 3;
const DEFAULT_EXPERIENCE: ExperienceLevel = "beginner";

type ChangeCallback = () => void;

const listeners: ChangeCallback[] = [];

function load(): StoredData {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return { techniques: {}, experienceLevel: DEFAULT_EXPERIENCE };
		const parsed = JSON.parse(raw);
		const techniques =
			parsed.techniques &&
			typeof parsed.techniques === "object" &&
			!Array.isArray(parsed.techniques)
				? (parsed.techniques as StoredData["techniques"])
				: {};
		const experienceLevel =
			typeof parsed.experienceLevel === "string"
				? (parsed.experienceLevel as ExperienceLevel)
				: DEFAULT_EXPERIENCE;
		return { techniques, experienceLevel };
	} catch {
		return { techniques: {}, experienceLevel: DEFAULT_EXPERIENCE };
	}
}

function save(data: StoredData): void {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function notify(): void {
	for (const cb of listeners) {
		cb();
	}
}

export function getLearnedTechniques(): Map<string, LearnedEntry> {
	const data = load();
	return new Map(Object.entries(data.techniques));
}

export function markLearned(techniqueId: string, confidence?: number): void {
	const data = load();
	const clampedConfidence = Math.max(
		MIN_CONFIDENCE,
		Math.min(MAX_CONFIDENCE, confidence ?? DEFAULT_CONFIDENCE),
	);
	const updated: StoredData = {
		...data,
		techniques: {
			...data.techniques,
			[techniqueId]: { confidence: clampedConfidence, learnedAt: Date.now() },
		},
	};
	save(updated);
	notify();
}

export function unmarkLearned(techniqueId: string): void {
	const data = load();
	const { [techniqueId]: _, ...rest } = data.techniques;
	save({ ...data, techniques: rest });
	notify();
}

export function isLearned(techniqueId: string): boolean {
	const data = load();
	return techniqueId in data.techniques;
}

export function getConfidence(techniqueId: string): number {
	const data = load();
	return data.techniques[techniqueId]?.confidence ?? 0;
}

export function setExperienceLevel(level: ExperienceLevel): void {
	const data = load();
	save({ ...data, experienceLevel: level });
	notify();
}

export function getExperienceLevel(): ExperienceLevel {
	return load().experienceLevel;
}

export function onChange(callback: ChangeCallback): () => void {
	listeners.push(callback);
	return () => {
		const index = listeners.indexOf(callback);
		if (index >= 0) {
			listeners.splice(index, 1);
		}
	};
}
