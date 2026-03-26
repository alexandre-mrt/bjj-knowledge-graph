import * as d3 from "d3";
import type {
	ActiveFilters,
	GraphData,
	GraphLink,
	GraphNode,
	LayoutMode,
	OnNodeClick,
} from "../types";
import { CATEGORY_COLORS, THEME, TYPE_COLORS } from "../types";
import {
	createDragBehavior,
	setupContextMenu,
	setupDoubleClick,
	setupEdgeHover,
	setupNodeClick,
	setupNodeHover,
} from "./graph-interactions";
import {
	applyForceLayout,
	applyHierarchicalLayout,
	buildAdjacencyMap,
	createSimulation,
} from "./graph-physics";
import {
	applyFiltersToState,
	highlightChainInState,
	highlightNodeInState,
	resetHighlightsInState,
} from "./graph-state-ops";
import { type GraphState, LINK_OPACITY } from "./graph-types";
import {
	assignLinkNumbers,
	createDefs,
	edgeStrokeWidth,
	linkPath,
	renderClusterHulls,
	startParticleAnimation,
	updateClusterHulls,
} from "./graph-visuals";

// === Constants ===

const MIN_NODE_RADIUS = 12;
const MAX_NODE_RADIUS = 40;

// === Module state ===

let state: GraphState | null = null;
let resizeObserver: ResizeObserver | null = null;

// === Build graph data structures ===

function buildNodes(data: GraphData): GraphNode[] {
	const techniqueCounts = new Map<string, number>();
	for (const t of data.techniques) {
		const count = techniqueCounts.get(t.fromPosition) ?? 0;
		techniqueCounts.set(t.fromPosition, count + 1);
	}

	const maxCount = Math.max(...techniqueCounts.values(), 1);

	return data.positions.map((p) => {
		const count = techniqueCounts.get(p.id) ?? 0;
		const ratio = count / maxCount;
		const radius = MIN_NODE_RADIUS + ratio * (MAX_NODE_RADIUS - MIN_NODE_RADIUS);
		return {
			id: p.id,
			name: p.name,
			category: p.category,
			description: p.description,
			gi: p.gi,
			noGi: p.noGi,
			dominance: p.dominance,
			techniqueCount: count,
			radius,
		};
	});
}

function buildLinks(data: GraphData): GraphLink[] {
	return data.transitions.map((t) => ({
		id: t.id,
		source: t.from,
		target: t.to,
		sourceId: t.from,
		targetId: t.to,
		primaryType: t.primaryType ?? "transition",
		techniqueIds: t.techniqueIds,
		giNogi: t.giNogi,
		bidirectional: t.bidirectional,
		techniqueCount: t.techniqueIds.length,
	}));
}

// === Init ===

export function initGraph(
	container: HTMLElement,
	data: GraphData,
	onNodeClick?: OnNodeClick,
): void {
	container.innerHTML = "";
	const width = container.clientWidth;
	const height = container.clientHeight;

	const nodes = buildNodes(data);
	const links = buildLinks(data);
	const linkNums = assignLinkNumbers(links);

	const svg = d3.select(container).append("svg").attr("width", width).attr("height", height);

	const defs = svg.append("defs");
	createDefs(defs);

	const zoomBehavior = d3
		.zoom<SVGSVGElement, unknown>()
		.scaleExtent([0.2, 5])
		.filter((event) => {
			// Allow pinch zoom (touch with 2+ fingers) and programmatic zoom
			// Block mouse wheel scroll zoom
			if (event.type === "wheel") return event.ctrlKey;
			return !event.button;
		})
		.on("zoom", (event: d3.D3ZoomEvent<SVGSVGElement, unknown>) => {
			g.attr("transform", event.transform.toString());
		});

	svg.call(zoomBehavior);
	const g = svg.append("g");

	const tooltip = d3
		.select(container)
		.append("div")
		.attr("class", "graph-tooltip")
		.style("opacity", 0);

	const defaultFilters: ActiveFilters = { giNogiMode: "both", types: new Set() };
	const simulation = createSimulation(nodes, links, width, height);
	const adjacencyMap = buildAdjacencyMap(links);

	state = {
		svg,
		g,
		simulation,
		nodes,
		links,
		data,
		currentLayout: "force",
		width,
		height,
		onNodeClick: onNodeClick ?? null,
		activeFilters: defaultFilters,
		nodeElements: null,
		linkElements: null,
		linkLabels: null,
		nodeLabels: null,
		hullElements: null,
		zoom: zoomBehavior,
		flowMode: false,
		highlightedNodeId: null,
		highlightedChain: null,
		selectedNodes: new Set(),
		adjacencyMap,
		tooltip,
		particleAnimationId: null,
	};

	renderGraph(linkNums);

	// Clean up previous observer if re-initializing
	if (resizeObserver) resizeObserver.disconnect();
	resizeObserver = new ResizeObserver(() => {
		if (!state) return;
		state.width = container.clientWidth;
		state.height = container.clientHeight;
		state.svg.attr("width", state.width).attr("height", state.height);
		state.simulation.force("center", d3.forceCenter(state.width / 2, state.height / 2));
		state.simulation.alpha(0.3).restart();
	});
	resizeObserver.observe(container);
}

// === Render ===

function renderGraph(linkNums: Map<string, number>): void {
	if (!state) return;
	const { g, nodes, links, simulation } = state;

	// Cluster hulls (behind everything)
	renderClusterHulls(state);

	// Links as paths (curved edges)
	const linkG = g.append("g").attr("class", "links");
	const linkElements = linkG
		.selectAll<SVGPathElement, GraphLink>("path")
		.data(links)
		.join("path")
		.attr("fill", "none")
		.attr("stroke", (d) => TYPE_COLORS[d.primaryType] ?? TYPE_COLORS.transition)
		.attr("stroke-width", (d) => edgeStrokeWidth(d))
		.attr("stroke-opacity", LINK_OPACITY)
		.attr("marker-end", (d) =>
			d.bidirectional ? "" : `url(#arrow-${d.primaryType ?? "transition"})`,
		);

	// Link hover labels
	const linkLabelG = g.append("g").attr("class", "link-labels");
	const linkLabels = linkLabelG
		.selectAll<SVGTextElement, GraphLink>("text")
		.data(links)
		.join("text")
		.attr("class", "link-label")
		.attr("text-anchor", "middle")
		.attr("dy", -6)
		.attr("fill", THEME.textMuted)
		.attr("font-size", "10px")
		.attr("opacity", 0)
		.text((d) =>
			d.techniqueCount > 0
				? `${d.techniqueCount} technique${d.techniqueCount === 1 ? "" : "s"}`
				: "",
		);

	// Node groups
	const nodeG = g.append("g").attr("class", "nodes");
	const nodeElements = nodeG
		.selectAll<SVGGElement, GraphNode>("g")
		.data(nodes)
		.join("g")
		.attr("class", "node-group")
		.attr("cursor", "pointer");

	// Node circles with base glow
	nodeElements
		.append("circle")
		.attr("r", (d) => d.radius)
		.attr("fill", (d) => CATEGORY_COLORS[d.category] ?? CATEGORY_COLORS.transitional)
		.attr("fill-opacity", 0.85)
		.attr("stroke", THEME.primary)
		.attr("stroke-width", 2)
		.style("filter", "url(#glow)");

	// Node labels below nodes
	const nodeLabels = nodeG
		.selectAll<SVGTextElement, GraphNode>("text")
		.data(nodes)
		.join("text")
		.attr("class", "node-label")
		.attr("text-anchor", "middle")
		.attr("dy", (d) => d.radius + 14)
		.attr("fill", THEME.text)
		.attr("font-size", "11px")
		.attr("pointer-events", "none")
		.text((d) => d.name);

	state.nodeElements = nodeElements;
	state.linkElements = linkElements;
	state.linkLabels = linkLabels;
	state.nodeLabels = nodeLabels;

	// Setup all interactions
	setupNodeHover(state);
	setupEdgeHover(state);
	setupNodeClick(state);
	setupDoubleClick(state);
	setupContextMenu(state);
	nodeElements.call(createDragBehavior(state));

	// Particles removed per user request

	// Tick handler — update DOM positions from simulation
	function updatePositions(): void {
		linkElements.attr("d", (d) => linkPath(d, linkNums));

		linkLabels
			.attr("x", (d) => {
				const s = d.source as GraphNode;
				const t = d.target as GraphNode;
				return ((s.x ?? 0) + (t.x ?? 0)) / 2;
			})
			.attr("y", (d) => {
				const s = d.source as GraphNode;
				const t = d.target as GraphNode;
				return ((s.y ?? 0) + (t.y ?? 0)) / 2;
			});

		nodeElements.attr("transform", (d) => `translate(${d.x ?? 0},${d.y ?? 0})`);
		nodeLabels.attr("x", (d) => d.x ?? 0).attr("y", (d) => (d.y ?? 0) + d.radius + 14);

		updateClusterHulls(state as GraphState);
	}

	simulation.on("tick", updatePositions);

	// Stop simulation permanently once settled — no more DOM updates
	simulation.on("end", () => {
		updatePositions(); // final render
		simulation.stop();
	});
}

// === Public API (thin wrappers around state) ===

export function switchLayout(mode: LayoutMode): void {
	if (!state) return;
	state.currentLayout = mode;
	if (mode === "hierarchical") {
		applyHierarchicalLayout(state);
	} else {
		applyForceLayout(state);
	}
}

export function applyFilters(filters: ActiveFilters): void {
	if (!state) return;
	applyFiltersToState(state, filters);
}

export function highlightNode(nodeId: string): void {
	if (!state) return;
	highlightNodeInState(state, nodeId);
}

export function highlightChain(chainNodeIds: string[], chainLinkIds: string[]): void {
	if (!state) return;
	highlightChainInState(state, chainNodeIds, chainLinkIds);
}

export function resetHighlights(): void {
	if (!state) return;
	resetHighlightsInState(state);
}

export function getCurrentLayout(): LayoutMode {
	return state?.currentLayout ?? "force";
}

export function getMinimapData(): {
	nodes: Array<{ x: number; y: number; color: string; r: number }>;
	links: Array<{ x1: number; y1: number; x2: number; y2: number }>;
} {
	if (!state) return { nodes: [], links: [] };
	return {
		nodes: state.nodes.map((n) => ({
			x: n.x ?? 0,
			y: n.y ?? 0,
			color: CATEGORY_COLORS[n.category] ?? "#9ca3af",
			r: n.radius * 0.3,
		})),
		links: state.links.map((l) => ({
			x1: (l.source as GraphNode).x ?? 0,
			y1: (l.source as GraphNode).y ?? 0,
			x2: (l.target as GraphNode).x ?? 0,
			y2: (l.target as GraphNode).y ?? 0,
		})),
	};
}

export function getSimulation(): d3.Simulation<GraphNode, GraphLink> | null {
	return state?.simulation ?? null;
}
