import type { ActiveFilters, GiNogiMode, GraphLink, GraphNode, TechniqueType } from "../types";
import { THEME } from "../types";
import { zoomToNode } from "./graph-interactions";
import { DIM_OPACITY, type GraphState, LINK_OPACITY, TRANSITION_DURATION } from "./graph-types";
import { edgeStrokeWidth } from "./graph-visuals";

// === Filter helpers ===

function isNodeVisible(node: GraphNode, filters: ActiveFilters): boolean {
	if (filters.giNogiMode === "gi") return node.gi;
	if (filters.giNogiMode === "nogi") return node.noGi;
	return true;
}

function isLinkVisible(link: GraphLink, filters: ActiveFilters): boolean {
	if (filters.types.size > 0 && !filters.types.has(link.primaryType as TechniqueType)) {
		return false;
	}
	const giNogi = link.giNogi ?? "universal";
	if (filters.giNogiMode === "gi" && giNogi === "nogi_only") return false;
	if (filters.giNogiMode === "nogi" && giNogi === "gi_only") return false;
	return true;
}

function getNodeDimmed(node: GraphNode, mode: GiNogiMode): boolean {
	if (mode === "gi") return !node.gi;
	if (mode === "nogi") return !node.noGi;
	return false;
}

// === Apply filters to state ===

export function applyFiltersToState(state: GraphState, filters: ActiveFilters): void {
	state.activeFilters = filters;

	const { nodeElements, linkElements, nodeLabels, nodes } = state;
	if (!nodeElements || !linkElements || !nodeLabels) return;

	linkElements
		.transition()
		.duration(TRANSITION_DURATION)
		.attr("stroke-opacity", (d) => (isLinkVisible(d, filters) ? LINK_OPACITY : 0))
		.attr("pointer-events", (d) => (isLinkVisible(d, filters) ? "auto" : "none"));

	nodeElements
		.select("circle")
		.transition()
		.duration(TRANSITION_DURATION)
		.attr("fill-opacity", (d: GraphNode) => {
			if (!isNodeVisible(d, filters)) return THEME.dimOpacity;
			if (getNodeDimmed(d, filters.giNogiMode)) return 0.3;
			return 0.85;
		})
		.style("filter", () => "url(#glow)");

	nodeLabels
		.transition()
		.duration(TRANSITION_DURATION)
		.attr("opacity", (d: GraphNode) => {
			const node = nodes.find((n) => n.id === d.id);
			if (!node) return 1;
			return isNodeVisible(node, filters) ? 1 : THEME.dimOpacity;
		});
}

// === Highlight a single node + its neighbors ===

export function highlightNodeInState(state: GraphState, nodeId: string): void {
	state.highlightedNodeId = nodeId;

	const { nodeElements, linkElements, nodeLabels, nodes, adjacencyMap } = state;
	if (!nodeElements || !linkElements || !nodeLabels) return;

	const targetNode = nodes.find((n) => n.id === nodeId);
	if (!targetNode) return;

	const neighbors = adjacencyMap.get(nodeId) ?? new Set<string>();

	nodeElements
		.select("circle")
		.transition()
		.duration(TRANSITION_DURATION)
		.attr("fill-opacity", (d: GraphNode) =>
			d.id === nodeId || neighbors.has(d.id) ? 1 : DIM_OPACITY,
		);

	nodeLabels
		.transition()
		.duration(TRANSITION_DURATION)
		.attr("opacity", (d: GraphNode) => (d.id === nodeId || neighbors.has(d.id) ? 1 : DIM_OPACITY));

	linkElements
		.transition()
		.duration(TRANSITION_DURATION)
		.attr("stroke-opacity", (d: GraphLink) =>
			d.sourceId === nodeId || d.targetId === nodeId ? 1 : 0.03,
		)
		.attr("marker-end", (d: GraphLink) => {
			const isConnected = d.sourceId === nodeId || d.targetId === nodeId;
			if (!isConnected || d.bidirectional) return "";
			return `url(#arrow-${d.primaryType ?? "transition"})`;
		});

	zoomToNode(state, targetNode, 1.5);
}

// === Highlight a chain of nodes/links (flow mode) ===

export function highlightChainInState(
	state: GraphState,
	chainNodeIds: string[],
	chainLinkIds: string[],
): void {
	state.highlightedChain = chainNodeIds;

	const { nodeElements, linkElements, nodeLabels } = state;
	if (!nodeElements || !linkElements || !nodeLabels) return;

	const nodeSet = new Set(chainNodeIds);
	const linkSet = new Set(chainLinkIds);

	nodeElements
		.select("circle")
		.transition()
		.duration(TRANSITION_DURATION)
		.attr("fill-opacity", (d: GraphNode) => (nodeSet.has(d.id) ? 1 : DIM_OPACITY));

	nodeLabels
		.transition()
		.duration(TRANSITION_DURATION)
		.attr("opacity", (d: GraphNode) => (nodeSet.has(d.id) ? 1 : DIM_OPACITY));

	linkElements
		.transition()
		.duration(TRANSITION_DURATION)
		.attr("stroke-opacity", (d: GraphLink) => (linkSet.has(d.id) ? 1 : 0.03))
		.attr("stroke-dasharray", (d: GraphLink) => (linkSet.has(d.id) ? "8 4" : ""))
		.attr("stroke-width", (d: GraphLink) => (linkSet.has(d.id) ? 3 : edgeStrokeWidth(d)))
		.attr("marker-end", (d: GraphLink) => {
			if (!linkSet.has(d.id) || d.bidirectional) return "";
			return `url(#arrow-${d.primaryType ?? "transition"})`;
		});
}

// === Reset all highlights ===

export function resetHighlightsInState(state: GraphState): void {
	state.highlightedNodeId = null;
	state.highlightedChain = null;
	state.selectedNodes.clear();

	const { nodeElements, linkElements, nodeLabels } = state;
	if (!nodeElements || !linkElements || !nodeLabels) return;

	nodeElements
		.select("circle")
		.transition()
		.duration(TRANSITION_DURATION)
		.attr("fill-opacity", 0.85);

	nodeLabels.transition().duration(TRANSITION_DURATION).attr("opacity", 1);

	linkElements
		.transition()
		.duration(TRANSITION_DURATION)
		.attr("stroke-opacity", LINK_OPACITY)
		.attr("stroke-dasharray", "")
		.attr("stroke-width", (d: GraphLink) => edgeStrokeWidth(d))
		.attr("marker-end", (d: GraphLink) =>
			d.bidirectional ? "" : `url(#arrow-${d.primaryType ?? "transition"})`,
		);
}
