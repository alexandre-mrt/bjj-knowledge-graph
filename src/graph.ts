import * as d3 from "d3";
import type {
	ActiveFilters,
	GiNogiMode,
	GraphData,
	GraphLink,
	GraphNode,
	LayoutMode,
	OnNodeClick,
	TechniqueType,
} from "./types";
import { CATEGORY_COLORS, THEME, TYPE_COLORS, escapeHtml } from "./types";

// === Constants ===

const MIN_NODE_RADIUS = 12;
const MAX_NODE_RADIUS = 40;
const LINK_OPACITY = 0.6;
const ARROW_SIZE = 8;
const HIERARCHY_TIERS: Record<string, number> = {
	standing: 0,
	top: 1,
	bottom: 2,
	leg_lock: 3,
	transitional: 1.5,
};

// === State ===

interface GraphState {
	svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;
	g: d3.Selection<SVGGElement, unknown, null, undefined>;
	simulation: d3.Simulation<GraphNode, GraphLink>;
	nodes: GraphNode[];
	links: GraphLink[];
	data: GraphData;
	currentLayout: LayoutMode;
	width: number;
	height: number;
	onNodeClick: OnNodeClick | null;
	activeFilters: ActiveFilters;
	nodeElements: d3.Selection<SVGGElement, GraphNode, SVGGElement, unknown> | null;
	linkElements: d3.Selection<SVGLineElement, GraphLink, SVGGElement, unknown> | null;
	linkLabels: d3.Selection<SVGTextElement, GraphLink, SVGGElement, unknown> | null;
	nodeLabels: d3.Selection<SVGTextElement, GraphNode, SVGGElement, unknown> | null;
	zoom: d3.ZoomBehavior<SVGSVGElement, unknown>;
	flowMode: boolean;
	highlightedNodeId: string | null;
	highlightedChain: string[] | null;
}

let state: GraphState | null = null;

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

// === Arrow markers ===

function createMarkers(defs: d3.Selection<SVGDefsElement, unknown, null, undefined>): void {
	for (const [type, color] of Object.entries(TYPE_COLORS)) {
		defs
			.append("marker")
			.attr("id", `arrow-${type}`)
			.attr("viewBox", "0 -5 10 10")
			.attr("refX", 20)
			.attr("refY", 0)
			.attr("markerWidth", ARROW_SIZE)
			.attr("markerHeight", ARROW_SIZE)
			.attr("orient", "auto")
			.append("path")
			.attr("d", "M0,-5L10,0L0,5")
			.attr("fill", color);
	}
}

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

	const svg = d3.select(container).append("svg").attr("width", width).attr("height", height);

	const defs = svg.append("defs");
	createMarkers(defs);

	// Glow filter for "both" mode common elements
	const glowFilter = defs.append("filter").attr("id", "glow");
	glowFilter.append("feGaussianBlur").attr("stdDeviation", "3").attr("result", "coloredBlur");
	const feMerge = glowFilter.append("feMerge");
	feMerge.append("feMergeNode").attr("in", "coloredBlur");
	feMerge.append("feMergeNode").attr("in", "SourceGraphic");

	const zoomBehavior = d3
		.zoom<SVGSVGElement, unknown>()
		.scaleExtent([0.2, 5])
		.on("zoom", (event: d3.D3ZoomEvent<SVGSVGElement, unknown>) => {
			g.attr("transform", event.transform.toString());
		});

	svg.call(zoomBehavior);

	const g = svg.append("g");

	// Tooltip
	const tooltip = d3
		.select(container)
		.append("div")
		.attr("class", "graph-tooltip")
		.style("opacity", 0);

	const defaultFilters: ActiveFilters = {
		giNogiMode: "both",
		types: new Set(),
	};

	const simulation = d3
		.forceSimulation<GraphNode>(nodes)
		.force(
			"link",
			d3
				.forceLink<GraphNode, GraphLink>(links)
				.id((d) => d.id)
				.distance(120),
		)
		.force("charge", d3.forceManyBody().strength(-300))
		.force("center", d3.forceCenter(width / 2, height / 2))
		.force(
			"collision",
			d3.forceCollide<GraphNode>().radius((d) => d.radius + 4),
		);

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
		zoom: zoomBehavior,
		flowMode: false,
		highlightedNodeId: null,
		highlightedChain: null,
	};

	renderGraph(tooltip);

	// Handle resize
	const observer = new ResizeObserver(() => {
		if (!state) return;
		state.width = container.clientWidth;
		state.height = container.clientHeight;
		state.svg.attr("width", state.width).attr("height", state.height);
		state.simulation.force("center", d3.forceCenter(state.width / 2, state.height / 2));
		state.simulation.alpha(0.3).restart();
	});
	observer.observe(container);
}

// === Render ===

function renderGraph(tooltip: d3.Selection<HTMLDivElement, unknown, null, undefined>): void {
	if (!state) return;
	const { g, nodes, links, simulation } = state;

	// Links
	const linkG = g.append("g").attr("class", "links");
	const linkElements = linkG
		.selectAll<SVGLineElement, GraphLink>("line")
		.data(links)
		.join("line")
		.attr("stroke", (d) => TYPE_COLORS[d.primaryType] ?? TYPE_COLORS.transition)
		.attr("stroke-width", (d) => Math.max(1, Math.min(d.techniqueCount, 4)))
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
		.text((d) => (d.techniqueCount > 0 ? `${d.techniqueCount} techniques` : ""));

	// Show label on hover
	linkElements
		.on("mouseenter", function (_event, d) {
			const idx = links.indexOf(d);
			linkLabels.filter((_ld, i) => i === idx).attr("opacity", 1);
			d3.select(this).attr("stroke-opacity", 1).attr("stroke-width", 4);
		})
		.on("mouseleave", function (_event, d) {
			const idx = links.indexOf(d);
			linkLabels.filter((_ld, i) => i === idx).attr("opacity", 0);
			d3.select(this)
				.attr("stroke-opacity", LINK_OPACITY)
				.attr("stroke-width", Math.max(1, Math.min(d.techniqueCount, 4)));
		});

	// Node groups
	const nodeG = g.append("g").attr("class", "nodes");
	const nodeElements = nodeG
		.selectAll<SVGGElement, GraphNode>("g")
		.data(nodes)
		.join("g")
		.attr("class", "node-group")
		.attr("cursor", "pointer");

	// Node circles
	nodeElements
		.append("circle")
		.attr("r", (d) => d.radius)
		.attr("fill", (d) => CATEGORY_COLORS[d.category] ?? CATEGORY_COLORS.transitional)
		.attr("fill-opacity", 0.85)
		.attr("stroke", THEME.primary)
		.attr("stroke-width", 2);

	// Node labels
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

	// Tooltip events
	nodeElements
		.on("mouseenter", function (_event, d) {
			tooltip
				.style("opacity", 1)
				.html(`<strong>${escapeHtml(d.name)}</strong><br/>${d.techniqueCount} techniques`);
			d3.select(this).select("circle").attr("stroke-width", 4).attr("stroke", THEME.accent);
		})
		.on("mousemove", (event) => {
			tooltip.style("left", `${event.pageX + 12}px`).style("top", `${event.pageY - 28}px`);
		})
		.on("mouseleave", function () {
			tooltip.style("opacity", 0);
			d3.select(this).select("circle").attr("stroke-width", 2).attr("stroke", THEME.primary);
		});

	// Click handler
	nodeElements.on("click", (_event, d) => {
		if (state?.onNodeClick) {
			state.onNodeClick(d.id);
		}
	});

	// Drag
	const dragBehavior = d3
		.drag<SVGGElement, GraphNode>()
		.on("start", (event, d) => {
			if (!event.active) simulation.alphaTarget(0.3).restart();
			d.fx = d.x;
			d.fy = d.y;
		})
		.on("drag", (_event, d) => {
			d.fx = _event.x;
			d.fy = _event.y;
		})
		.on("end", (event, d) => {
			if (!event.active) simulation.alphaTarget(0);
			d.fx = null;
			d.fy = null;
		});

	nodeElements.call(dragBehavior);

	// Tick
	simulation.on("tick", () => {
		linkElements
			.attr("x1", (d) => (d.source as GraphNode).x ?? 0)
			.attr("y1", (d) => (d.source as GraphNode).y ?? 0)
			.attr("x2", (d) => (d.target as GraphNode).x ?? 0)
			.attr("y2", (d) => (d.target as GraphNode).y ?? 0);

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
	});

	state.nodeElements = nodeElements;
	state.linkElements = linkElements;
	state.linkLabels = linkLabels;
	state.nodeLabels = nodeLabels;
}

// === Layout switching ===

export function switchLayout(mode: LayoutMode): void {
	if (!state) return;
	state.currentLayout = mode;

	if (mode === "hierarchical") {
		applyHierarchicalLayout();
	} else {
		applyForceLayout();
	}
}

function applyHierarchicalLayout(): void {
	if (!state) return;
	const { simulation, nodes, width, height } = state;

	simulation.stop();

	// Group nodes by category tier
	const tiers = new Map<number, GraphNode[]>();
	for (const node of nodes) {
		const tier = HIERARCHY_TIERS[node.category] ?? 1;
		if (!tiers.has(tier)) tiers.set(tier, []);
		tiers.get(tier)?.push(node);
	}

	const sortedTiers = [...tiers.entries()].sort((a, b) => a[0] - b[0]);
	const tierCount = sortedTiers.length;
	const verticalSpacing = height / (tierCount + 1);

	for (let i = 0; i < sortedTiers.length; i++) {
		const tierNodes = sortedTiers[i][1];
		const horizontalSpacing = width / (tierNodes.length + 1);
		for (let j = 0; j < tierNodes.length; j++) {
			const node = tierNodes[j];
			node.fx = horizontalSpacing * (j + 1);
			node.fy = verticalSpacing * (i + 1);
		}
	}

	simulation.alpha(0.5).restart();

	// Let it settle then release
	setTimeout(() => {
		if (!state) return;
		state.simulation.alphaTarget(0).alphaDecay(0.05);
	}, 1000);
}

function applyForceLayout(): void {
	if (!state) return;

	// Release all fixed positions
	for (const node of state.nodes) {
		node.fx = null;
		node.fy = null;
	}

	state.simulation
		.force(
			"link",
			d3
				.forceLink<GraphNode, GraphLink>(state.links)
				.id((d) => d.id)
				.distance(120),
		)
		.force("charge", d3.forceManyBody().strength(-300))
		.force("center", d3.forceCenter(state.width / 2, state.height / 2))
		.alpha(0.8)
		.restart();
}

// === Filtering ===

export function applyFilters(filters: ActiveFilters): void {
	if (!state) return;
	state.activeFilters = filters;

	const { nodeElements, linkElements, nodeLabels, nodes, links } = state;
	if (!nodeElements || !linkElements || !nodeLabels) return;

	// Update link visibility
	linkElements
		.transition()
		.duration(300)
		.attr("stroke-opacity", (d) => (isLinkVisible(d, filters) ? LINK_OPACITY : 0))
		.attr("pointer-events", (d) => (isLinkVisible(d, filters) ? "auto" : "none"));

	// Update node visibility/dimming
	nodeElements
		.select("circle")
		.transition()
		.duration(300)
		.attr("fill-opacity", (d) => {
			if (!isNodeVisible(d, filters)) return THEME.dimOpacity;
			if (getNodeDimmed(d, filters.giNogiMode)) return 0.3;
			return 0.85;
		})
		.attr("filter", (d) => {
			if (filters.giNogiMode === "both" && d.gi && d.noGi) return "url(#glow)";
			return "";
		});

	nodeLabels
		.transition()
		.duration(300)
		.attr("opacity", (d) => {
			const node = nodes.find((n) => n.id === d.id);
			if (!node) return 1;
			return isNodeVisible(node, filters) ? 1 : THEME.dimOpacity;
		});
}

// === Highlight node ===

export function highlightNode(nodeId: string): void {
	if (!state) return;
	state.highlightedNodeId = nodeId;

	const { nodeElements, linkElements, nodeLabels, nodes } = state;
	if (!nodeElements || !linkElements || !nodeLabels) return;

	const targetNode = nodes.find((n) => n.id === nodeId);
	if (!targetNode) return;

	// Dim everything
	nodeElements
		.select("circle")
		.transition()
		.duration(300)
		.attr("fill-opacity", (d) => (d.id === nodeId ? 1 : THEME.dimOpacity));

	nodeLabels
		.transition()
		.duration(300)
		.attr("opacity", (d) => (d.id === nodeId ? 1 : THEME.dimOpacity));

	linkElements
		.transition()
		.duration(300)
		.attr("stroke-opacity", (d) =>
			d.sourceId === nodeId || d.targetId === nodeId ? 1 : THEME.dimOpacity,
		);

	// Pan to node
	panToNode(targetNode);
}

function panToNode(node: GraphNode): void {
	if (!state) return;
	const { svg, zoom, width, height } = state;

	const scale = 1.5;
	const x = -(node.x ?? 0) * scale + width / 2;
	const y = -(node.y ?? 0) * scale + height / 2;

	svg.transition().duration(500).call(zoom.transform, d3.zoomIdentity.translate(x, y).scale(scale));
}

// === Highlight chain (flow mode) ===

export function highlightChain(chainNodeIds: string[], chainLinkIds: string[]): void {
	if (!state) return;
	state.highlightedChain = chainNodeIds;

	const { nodeElements, linkElements, nodeLabels } = state;
	if (!nodeElements || !linkElements || !nodeLabels) return;

	const nodeSet = new Set(chainNodeIds);
	const linkSet = new Set(chainLinkIds);

	nodeElements
		.select("circle")
		.transition()
		.duration(300)
		.attr("fill-opacity", (d) => (nodeSet.has(d.id) ? 1 : THEME.dimOpacity));

	nodeLabels
		.transition()
		.duration(300)
		.attr("opacity", (d) => (nodeSet.has(d.id) ? 1 : THEME.dimOpacity));

	linkElements
		.transition()
		.duration(300)
		.attr("stroke-opacity", (d) => (linkSet.has(d.id) ? 1 : THEME.dimOpacity))
		.attr("stroke-dasharray", (d) => (linkSet.has(d.id) ? "8 4" : ""))
		.attr("stroke-width", (d) => (linkSet.has(d.id) ? 3 : 1));
}

// === Reset highlights ===

export function resetHighlights(): void {
	if (!state) return;
	state.highlightedNodeId = null;
	state.highlightedChain = null;

	const { nodeElements, linkElements, nodeLabels } = state;
	if (!nodeElements || !linkElements || !nodeLabels) return;

	nodeElements.select("circle").transition().duration(300).attr("fill-opacity", 0.85);

	nodeLabels.transition().duration(300).attr("opacity", 1);

	linkElements
		.transition()
		.duration(300)
		.attr("stroke-opacity", LINK_OPACITY)
		.attr("stroke-dasharray", "")
		.attr("stroke-width", (d) => Math.max(1, Math.min(d.techniqueCount, 4)));
}

// === Get current layout ===

export function getCurrentLayout(): LayoutMode {
	return state?.currentLayout ?? "force";
}

// === Get minimap data ===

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
