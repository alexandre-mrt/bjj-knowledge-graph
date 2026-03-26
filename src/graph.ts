import type * as d3 from "d3";
import type { GraphData } from "./data-loader";

type LayoutMode = "force" | "hierarchical";

let currentLayout: LayoutMode = "force";
const svg: d3.Selection<SVGSVGElement, unknown, null, undefined> | null = null;

export function initGraph(container: HTMLElement, data: GraphData): void {
	console.log(`Initializing graph in container with ${data.positions.length} positions`);

	// TODO: Create SVG, build force simulation, render nodes + links
	currentLayout = "force";
	void svg;
	void container;
}

export function switchLayout(mode: LayoutMode): void {
	currentLayout = mode;
	console.log(`Switched layout to: ${currentLayout}`);
	// TODO: Rebuild layout based on mode
}

export function highlightNode(nodeId: string): void {
	console.log(`Highlighting node: ${nodeId}`);
	// TODO: Highlight the node and its connections
}

export function highlightPath(techniqueIds: string[]): void {
	console.log(`Highlighting path: ${techniqueIds.join(" -> ")}`);
	// TODO: Highlight a chain of techniques
}

export function resetHighlights(): void {
	console.log("Resetting highlights");
	// TODO: Remove all highlights
}
