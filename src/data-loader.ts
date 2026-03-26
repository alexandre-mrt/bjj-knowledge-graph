import type { GraphData, Position, Technique, Transition } from "./types";

// === Raw JSON types (snake_case from data files) ===

interface RawPosition {
	id: string;
	name: string;
	category: string;
	description?: string;
	gi_nogi: string;
	dominance?: string;
}

interface RawTechnique {
	id: string;
	name: string;
	type: string;
	from_position: string;
	to_position?: string | null;
	description?: string;
	gi_nogi: string;
	difficulty?: string;
	style?: string;
	counters?: string[];
	famous_for?: string;
	video_keywords?: string;
	video_url?: string | null;
	attack_chains?: string[];
}

interface RawTransition {
	id: string;
	from_position: string;
	to_position: string;
	technique_ids: string[];
	primary_type?: string;
	gi_nogi?: string;
	bidirectional?: boolean;
}

// === Mappers ===

function giNogiFlags(value: string): { gi: boolean; noGi: boolean } {
	switch (value) {
		case "gi_only":
			return { gi: true, noGi: false };
		case "nogi_only":
			return { gi: false, noGi: true };
		default:
			return { gi: true, noGi: true };
	}
}

function mapPosition(raw: RawPosition): Position {
	const flags = giNogiFlags(raw.gi_nogi);
	return {
		id: raw.id,
		name: raw.name,
		category: raw.category as Position["category"],
		description: raw.description,
		gi: flags.gi,
		noGi: flags.noGi,
		dominance: raw.dominance,
	};
}

function mapTechnique(raw: RawTechnique): Technique {
	const flags = giNogiFlags(raw.gi_nogi);
	return {
		id: raw.id,
		name: raw.name,
		type: raw.type as Technique["type"],
		fromPosition: raw.from_position,
		toPosition: raw.to_position ?? undefined,
		description: raw.description,
		famousFor: raw.famous_for,
		gi: flags.gi,
		noGi: flags.noGi,
		difficulty: raw.difficulty,
		style: raw.style,
		counters: raw.counters,
		attackChains: raw.attack_chains,
		videoKeywords: raw.video_keywords,
		videoUrl: raw.video_url ?? undefined,
		giNogi: raw.gi_nogi,
	};
}

function mapTransition(raw: RawTransition): Transition {
	return {
		id: raw.id,
		from: raw.from_position,
		to: raw.to_position,
		techniqueIds: raw.technique_ids,
		primaryType: raw.primary_type,
		giNogi: raw.gi_nogi,
		bidirectional: raw.bidirectional,
	};
}

// === Loader ===

async function fetchJson<T>(path: string): Promise<T> {
	const response = await fetch(path);
	if (!response.ok) {
		throw new Error(`Failed to load ${path}: ${response.statusText}`);
	}
	return response.json() as Promise<T>;
}

export async function loadGraphData(): Promise<GraphData> {
	const [rawPositions, rawTechGi, rawTechNogi, rawTechCommon, rawTransitions] = await Promise.all([
		fetchJson<RawPosition[]>("/positions.json"),
		fetchJson<RawTechnique[]>("/techniques-gi.json"),
		fetchJson<RawTechnique[]>("/techniques-nogi.json"),
		fetchJson<RawTechnique[]>("/techniques-common.json"),
		fetchJson<RawTransition[]>("/transitions.json"),
	]);

	const positions = rawPositions.map(mapPosition);
	const techniques = [
		...rawTechGi.map(mapTechnique),
		...rawTechNogi.map(mapTechnique),
		...rawTechCommon.map(mapTechnique),
	];
	const transitions = rawTransitions.map(mapTransition);

	console.log(
		`Loaded: ${positions.length} positions, ${techniques.length} techniques, ${transitions.length} transitions`,
	);

	return { positions, techniques, transitions };
}
