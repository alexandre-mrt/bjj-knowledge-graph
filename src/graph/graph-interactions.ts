import * as d3 from "d3";
import type { GraphLink, GraphNode } from "../types";
import { escapeHtml } from "../types";
import {
	DIM_OPACITY,
	type GraphState,
	LINK_OPACITY,
	TRANSITION_DURATION,
	ZOOM_DURATION,
} from "./graph-types";
import { edgeStrokeWidth } from "./graph-visuals";

// === Hover on node: glow + size increase + dim others ===

export function setupNodeHover(state: GraphState): void {
	const { nodeElements, linkElements, nodeLabels, adjacencyMap } = state;
	if (!nodeElements || !linkElements || !nodeLabels) return;

	let hoveredId: string | null = null;

	nodeElements
		.on("mouseenter.hover", function (_event, d) {
			// Skip if already hovering this node (prevents re-trigger from child elements)
			if (hoveredId === d.id) return;
			hoveredId = d.id;

			const neighbors = adjacencyMap.get(d.id) ?? new Set<string>();

			// Disable edge pointer events to prevent flicker with overlapping edges
			linkElements.style("pointer-events", "none");

			// Glow on hovered node
			d3.select(this).select("circle").style("filter", "url(#glow-hover)");

			// Dim non-connected nodes
			nodeElements
				.select("circle")
				.attr("fill-opacity", (n: GraphNode) =>
					n.id === d.id || neighbors.has(n.id) ? 1.0 : DIM_OPACITY,
				);

			nodeLabels.attr("opacity", (n: GraphNode) =>
				n.id === d.id || neighbors.has(n.id) ? 1 : 0.03,
			);

			// Highlight only edges starting FROM this node, dim others + hide their arrows
			linkElements
				.attr("stroke-opacity", (l: GraphLink) => ((l.source as GraphNode).id === d.id ? 1 : 0.03))
				.attr("marker-end", (l: GraphLink) => {
					const isHighlighted = (l.source as GraphNode).id === d.id;
					if (!isHighlighted) return "";
					return l.bidirectional ? "" : `url(#arrow-${l.primaryType ?? "transition"})`;
				});

			// Show tooltip
			state.tooltip
				.style("opacity", 1)
				.html(
					`<strong>${escapeHtml(d.name)}</strong><br/>${d.techniqueCount} technique${d.techniqueCount === 1 ? "" : "s"}`,
				);
		})
		.on("mousemove.hover", (event) => {
			state.tooltip.style("left", `${event.pageX + 12}px`).style("top", `${event.pageY - 28}px`);
		})
		.on("mouseleave.hover", function (_event, d) {
			// Only reset if actually leaving this node (not just moving between children)
			const relatedTarget = (_event as MouseEvent).relatedTarget as Element | null;
			const thisEl = this as Element;
			if (relatedTarget && thisEl.contains(relatedTarget)) return;

			hoveredId = null;

			// Re-enable edge pointer events
			linkElements.style("pointer-events", "auto");

			// Reset filter
			d3.select(this).select("circle").style("filter", "url(#glow)");

			if (state.highlightedNodeId !== null || state.selectedNodes.size > 0) {
				// Restore selection highlight instead of leaving hover state frozen
				const selectedId = state.highlightedNodeId ?? [...state.selectedNodes][0];
				if (selectedId) {
					const neighbors = adjacencyMap.get(selectedId) ?? new Set<string>();
					nodeElements
						.select("circle")
						.attr("fill-opacity", (n: GraphNode) =>
							n.id === selectedId || neighbors.has(n.id) ? 1 : DIM_OPACITY,
						);
					nodeLabels.attr("opacity", (n: GraphNode) =>
						n.id === selectedId || neighbors.has(n.id) ? 1 : DIM_OPACITY,
					);
					linkElements
						.attr("stroke-opacity", (l: GraphLink) =>
							(l.source as GraphNode).id === selectedId ||
							(l.target as GraphNode).id === selectedId
								? 1
								: 0.03,
						)
						.attr("marker-end", (l: GraphLink) => {
							const isConnected =
								(l.source as GraphNode).id === selectedId ||
								(l.target as GraphNode).id === selectedId;
							if (!isConnected || l.bidirectional) return "";
							return `url(#arrow-${l.primaryType ?? "transition"})`;
						});
				}
			} else {
				nodeElements.select("circle").attr("fill-opacity", 0.85);
				nodeLabels.attr("opacity", 1);
				linkElements
					.attr("stroke-opacity", LINK_OPACITY)
					.attr("marker-end", (l: GraphLink) =>
						l.bidirectional ? "" : `url(#arrow-${l.primaryType ?? "transition"})`,
					);
			}

			state.tooltip.style("opacity", 0);
		});
}

// === Edge hover: show full technique list tooltip ===

export function setupEdgeHover(state: GraphState): void {
	const { linkElements } = state;
	if (!linkElements) return;

	linkElements
		.on("mouseenter.hover", function (_event, d) {
			// Show technique names in tooltip
			const techNames = d.techniqueIds
				.map((tid) => {
					const tech = state.data.techniques.find((t) => t.id === tid);
					return tech ? escapeHtml(tech.name) : tid;
				})
				.join("<br/>");

			const sourceNode = d.source as GraphNode;
			const targetNode = d.target as GraphNode;
			const header = `<strong>${escapeHtml(sourceNode.name)} → ${escapeHtml(targetNode.name)}</strong><br/>`;

			state.tooltip
				.style("opacity", 1)
				.style("white-space", "normal")
				.style("max-width", "250px")
				.html(`${header}${techNames}`);

			d3.select(this)
				.attr("stroke-opacity", 1)
				.attr("stroke-width", edgeStrokeWidth(d) * 1.5);
		})
		.on("mousemove.hover", (event) => {
			state.tooltip.style("left", `${event.pageX + 12}px`).style("top", `${event.pageY - 28}px`);
		})
		.on("mouseleave.hover", function (_event, d) {
			state.tooltip.style("opacity", 0).style("white-space", "nowrap").style("max-width", "");
			d3.select(this).attr("stroke-opacity", LINK_OPACITY).attr("stroke-width", edgeStrokeWidth(d));
		});
}

// === Click: zoom + pan to node, then trigger callback ===

export function setupNodeClick(state: GraphState): void {
	const { nodeElements, svg } = state;
	if (!nodeElements) return;

	nodeElements.on("click.select", (event, d) => {
		event.stopPropagation();

		if (event.shiftKey) {
			if (state.selectedNodes.has(d.id)) {
				state.selectedNodes.delete(d.id);
			} else {
				state.selectedNodes.add(d.id);
			}
			updateSelectionRings(state);
			return;
		}

		state.selectedNodes.clear();
		state.selectedNodes.add(d.id);
		updateSelectionRings(state);
		zoomToNode(state, d, 2);

		if (state.onNodeClick) {
			state.onNodeClick(d.id);
		}
	});

	svg.on("click.reset", () => {
		state.selectedNodes.clear();
		state.highlightedNodeId = null;
		updateSelectionRings(state);
		resetAllOpacities(state);
		d3.select(".context-menu").remove();
	});
}

// === Double-click: neighborhood focus ===

export function setupDoubleClick(state: GraphState): void {
	const { nodeElements, linkElements, nodeLabels, adjacencyMap } = state;
	if (!nodeElements || !linkElements || !nodeLabels) return;

	nodeElements.on("dblclick.neighborhood", (event, d) => {
		event.stopPropagation();
		event.preventDefault();

		const neighbors = adjacencyMap.get(d.id) ?? new Set<string>();

		nodeElements
			.select("circle")
			.transition()
			.duration(TRANSITION_DURATION)
			.attr("fill-opacity", (n: GraphNode) =>
				n.id === d.id || neighbors.has(n.id) ? 1 : DIM_OPACITY,
			);

		nodeLabels
			.transition()
			.duration(TRANSITION_DURATION)
			.attr("opacity", (n: GraphNode) => (n.id === d.id || neighbors.has(n.id) ? 1 : 0));

		linkElements
			.transition()
			.duration(TRANSITION_DURATION)
			.attr("stroke-opacity", (l: GraphLink) =>
				(l.source as GraphNode).id === d.id || (l.target as GraphNode).id === d.id
					? 1
					: DIM_OPACITY,
			);
	});
}

// === Drag behavior ===

export function createDragBehavior(
	state: GraphState,
): d3.DragBehavior<SVGGElement, GraphNode, GraphNode | d3.SubjectPosition> {
	return d3
		.drag<SVGGElement, GraphNode>()
		.on("start", (event, d) => {
			if (!event.active) state.simulation.alphaTarget(0.3).restart();
			d.fx = d.x;
			d.fy = d.y;
		})
		.on("drag", (event, d) => {
			d.fx = event.x;
			d.fy = event.y;
		})
		.on("end", (event, d) => {
			if (!event.active) state.simulation.alphaTarget(0);
			d.fx = null;
			d.fy = null;
		});
}

// === Context menu ===

export function setupContextMenu(state: GraphState): void {
	const { nodeElements } = state;
	if (!nodeElements) return;

	nodeElements.on("contextmenu", (event, d) => {
		event.preventDefault();
		event.stopPropagation();

		d3.select(".context-menu").remove();

		const menuItems = [
			{
				label: "Show techniques",
				action: () => {
					setTimeout(() => {
						if (state.onNodeClick) state.onNodeClick(d.id);
					}, 50);
				},
			},
			{
				label: "Show connections",
				action: () => highlightNeighborhood(state, d),
			},
			{
				label: "Start flow from here",
				action: () => {
					const firstTech = state.data.techniques.find(
						(t) => t.fromPosition === d.id && t.attackChains && t.attackChains.length > 0,
					);
					if (firstTech && state.onNodeClick) {
						state.onNodeClick(firstTech.id);
					}
				},
			},
			{
				label: "Focus neighborhood",
				action: () => {
					zoomToNode(state, d, 2);
					highlightNeighborhood(state, d);
				},
			},
		];

		const menu = d3
			.select("body")
			.append("div")
			.attr("class", "context-menu")
			.style("left", `${event.pageX}px`)
			.style("top", `${event.pageY}px`);

		menu
			.selectAll("div")
			.data(menuItems)
			.join("div")
			.attr("class", "context-menu-item")
			.text((item) => item.label)
			.on("click", (_e, item) => {
				item.action();
				menu.remove();
			});

		setTimeout(() => {
			d3.select("body").on("click.context-menu", () => {
				menu.remove();
				d3.select("body").on("click.context-menu", null);
			});
		}, 0);
	});
}

// === Zoom to node ===

export function zoomToNode(state: GraphState, node: GraphNode, scale = 2): void {
	const { svg, zoom, width, height } = state;
	const transform = d3.zoomIdentity
		.translate(width / 2, height / 2)
		.scale(scale)
		.translate(-(node.x ?? 0), -(node.y ?? 0));

	svg.transition().duration(ZOOM_DURATION).ease(d3.easeCubicInOut).call(zoom.transform, transform);
}

// === Highlight neighborhood (internal) ===

function highlightNeighborhood(state: GraphState, node: GraphNode): void {
	const { nodeElements, linkElements, nodeLabels, adjacencyMap } = state;
	if (!nodeElements || !linkElements || !nodeLabels) return;

	const neighbors = adjacencyMap.get(node.id) ?? new Set<string>();

	nodeElements
		.select("circle")
		.transition()
		.duration(TRANSITION_DURATION)
		.attr("fill-opacity", (d: GraphNode) =>
			d.id === node.id || neighbors.has(d.id) ? 1 : DIM_OPACITY,
		);

	nodeLabels
		.transition()
		.duration(TRANSITION_DURATION)
		.attr("opacity", (d: GraphNode) => (d.id === node.id || neighbors.has(d.id) ? 1 : 0));

	linkElements
		.transition()
		.duration(TRANSITION_DURATION)
		.attr("stroke-opacity", (d: GraphLink) =>
			(d.source as GraphNode).id === node.id || (d.target as GraphNode).id === node.id
				? 1
				: DIM_OPACITY,
		);
}

// === Selection ring ===

function updateSelectionRings(state: GraphState): void {
	const { nodeElements, selectedNodes } = state;
	if (!nodeElements) return;

	nodeElements.select(".selection-ring").remove();

	nodeElements
		.filter((d) => selectedNodes.has(d.id))
		.append("circle")
		.attr("class", "selection-ring")
		.attr("r", (d) => d.radius + 5)
		.attr("fill", "none")
		.attr("stroke", "#ffffff")
		.attr("stroke-width", 2.5)
		.attr("stroke-opacity", 0.8)
		.attr("pointer-events", "none");
}

// === Reset all opacities ===

export function resetAllOpacities(state: GraphState): void {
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
		.attr("stroke-width", (d: GraphLink) => edgeStrokeWidth(d));
}
