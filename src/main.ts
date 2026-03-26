import * as d3 from "d3";
import { loadGraphData } from "./data-loader";
import { initGraph } from "./graph";
import { initFilters } from "./ui/filters";
import { initSearch } from "./ui/search";

async function init(): Promise<void> {
	console.log(`BJJ Knowledge Graph — D3 v${d3.version}`);

	const data = await loadGraphData();

	const container = document.getElementById("graph-container");
	if (!container) {
		throw new Error("Missing #graph-container element");
	}

	initGraph(container, data);
	initFilters();
	initSearch(data);

	console.log("App initialized");
}

init().catch((err) => console.error("Failed to initialize:", err));
