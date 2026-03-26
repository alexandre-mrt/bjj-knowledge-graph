export interface Position {
	id: string;
	name: string;
	category: string;
	description?: string;
	gi: boolean;
	noGi: boolean;
}

export interface Technique {
	id: string;
	name: string;
	type: "submission" | "sweep" | "escape" | "pass" | "takedown" | "transition";
	fromPosition: string;
	toPosition?: string;
	description?: string;
	practitioners?: string[];
	gi: boolean;
	noGi: boolean;
}

export interface Transition {
	id: string;
	from: string;
	to: string;
	techniques: string[];
}

export interface GraphData {
	positions: Position[];
	techniques: Technique[];
	transitions: Transition[];
}

async function fetchJson<T>(path: string): Promise<T> {
	const response = await fetch(path);
	if (!response.ok) {
		throw new Error(`Failed to load ${path}: ${response.statusText}`);
	}
	return response.json() as Promise<T>;
}

export async function loadGraphData(): Promise<GraphData> {
	const [positions, techniques, transitions] = await Promise.all([
		fetchJson<Position[]>("/positions.json").catch(() => [] as Position[]),
		fetchJson<Technique[]>("/techniques.json").catch(() => [] as Technique[]),
		fetchJson<Transition[]>("/transitions.json").catch(() => [] as Transition[]),
	]);

	console.log(
		`Loaded: ${positions.length} positions, ${techniques.length} techniques, ${transitions.length} transitions`,
	);

	return { positions, techniques, transitions };
}
