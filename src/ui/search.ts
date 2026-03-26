import type { GraphData } from "../data-loader";

export function initSearch(data: GraphData): void {
	const input = document.getElementById("search") as HTMLInputElement | null;
	if (!input) return;

	input.addEventListener("input", () => {
		const query = input.value.toLowerCase().trim();
		if (query.length < 2) return;

		const matches = [
			...data.positions.filter((p) => p.name.toLowerCase().includes(query)),
			...data.techniques.filter((t) => t.name.toLowerCase().includes(query)),
		];

		console.log(`Search "${query}": ${matches.length} results`);
		// TODO: Display search results dropdown
	});

	console.log("Search initialized");
}
