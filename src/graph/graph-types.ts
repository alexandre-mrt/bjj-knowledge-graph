import type * as d3 from "d3";
import type { ActiveFilters, GraphLink, GraphNode, LayoutMode, OnNodeClick } from "../types";

// === Graph-specific state ===

export interface GraphState {
	svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;
	g: d3.Selection<SVGGElement, unknown, null, undefined>;
	simulation: d3.Simulation<GraphNode, GraphLink>;
	nodes: GraphNode[];
	links: GraphLink[];
	data: import("../types").GraphData;
	currentLayout: LayoutMode;
	width: number;
	height: number;
	onNodeClick: OnNodeClick | null;
	activeFilters: ActiveFilters;
	nodeElements: d3.Selection<SVGGElement, GraphNode, SVGGElement, unknown> | null;
	linkElements: d3.Selection<SVGPathElement, GraphLink, SVGGElement, unknown> | null;
	linkLabels: d3.Selection<SVGTextElement, GraphLink, SVGGElement, unknown> | null;
	nodeLabels: d3.Selection<SVGTextElement, GraphNode, SVGGElement, unknown> | null;
	hullElements: d3.Selection<SVGPathElement, ClusterHull, SVGGElement, unknown> | null;
	zoom: d3.ZoomBehavior<SVGSVGElement, unknown>;
	flowMode: boolean;
	highlightedNodeId: string | null;
	highlightedChain: string[] | null;
	selectedNodes: Set<string>;
	adjacencyMap: Map<string, Set<string>>;
	tooltip: d3.Selection<HTMLDivElement, unknown, null, undefined>;
	particleAnimationId: number | null;
}

export interface ClusterHull {
	category: string;
	path: string;
}

export interface Particle {
	linkIndex: number;
	t: number;
	speed: number;
	opacity: number;
}

// === Constants ===

export const MIN_NODE_RADIUS = 12;
export const MAX_NODE_RADIUS = 40;
export const LINK_OPACITY = 0.5;
export const ARROW_SIZE = 6;
export const DIM_OPACITY = 0.05;
export const TRANSITION_DURATION = 300;
export const ZOOM_DURATION = 750;

export const HIERARCHY_TIERS: Record<string, number> = {
	standing: 0,
	top: 1,
	bottom: 2,
	leg_lock: 3,
	transitional: 1.5,
};

// === Cluster center computation ===

export const POSITION_CATEGORIES = [
	"standing",
	"top",
	"bottom",
	"leg_lock",
	"transitional",
] as const;

export function computeClusterCenters(
	width: number,
	height: number,
): Record<string, { x: number; y: number }> {
	const angleStep = (2 * Math.PI) / POSITION_CATEGORIES.length;
	const clusterRadius = Math.min(width, height) * 0.3;

	return Object.fromEntries(
		POSITION_CATEGORIES.map((cat, i) => [
			cat,
			{
				x: width / 2 + clusterRadius * Math.cos(i * angleStep - Math.PI / 2),
				y: height / 2 + clusterRadius * Math.sin(i * angleStep - Math.PI / 2),
			},
		]),
	);
}
