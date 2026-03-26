import * as d3 from "d3";
import type { GraphLink, GraphNode, PositionCategory } from "../types";
import { type GraphState, computeClusterCenters } from "./graph-types";

// === Force simulation configuration ===

const CHARGE_STRENGTH = -250;
const CHARGE_DISTANCE_MAX = 400;
const LINK_BASE_DISTANCE = 90;
const LINK_STRENGTH = 0.4;
const COLLISION_PADDING = 15;
const COLLISION_STRENGTH = 0.7;
const COLLISION_ITERATIONS = 2;
const VELOCITY_DECAY = 0.35;
const ALPHA_DECAY = 0.01;
const ALPHA_MIN = 0.001;
const CENTER_STRENGTH = 0.05;
const CLUSTER_STRENGTH = 0.15;

// === Custom cluster force ===

function forceCluster(
	clusterCenters: Record<string, { x: number; y: number }>,
	strength: number,
): d3.Force<GraphNode, GraphLink> {
	let nodes: GraphNode[] = [];

	const force: d3.Force<GraphNode, GraphLink> & {
		initialize: (n: GraphNode[]) => void;
	} = Object.assign(
		(alpha: number) => {
			for (const node of nodes) {
				const center = clusterCenters[node.category];
				if (!center || node.x === undefined || node.y === undefined) continue;

				const vx = node.vx ?? 0;
				const vy = node.vy ?? 0;
				node.vx = vx - (node.x - center.x) * strength * alpha;
				node.vy = vy - (node.y - center.y) * strength * alpha;
			}
		},
		{
			initialize(n: GraphNode[]) {
				nodes = n;
			},
		},
	);

	return force;
}

// === Create simulation ===

export function createSimulation(
	nodes: GraphNode[],
	links: GraphLink[],
	width: number,
	height: number,
): d3.Simulation<GraphNode, GraphLink> {
	const clusterCenters = computeClusterCenters(width, height);

	const simulation = d3
		.forceSimulation<GraphNode>(nodes)
		.force(
			"link",
			d3
				.forceLink<GraphNode, GraphLink>(links)
				.id((d) => d.id)
				.distance((d) => LINK_BASE_DISTANCE + d.techniqueCount * 5)
				.strength(LINK_STRENGTH),
		)
		.force(
			"charge",
			d3.forceManyBody<GraphNode>().strength(CHARGE_STRENGTH).distanceMax(CHARGE_DISTANCE_MAX),
		)
		.force("center", d3.forceCenter(width / 2, height / 2).strength(CENTER_STRENGTH))
		.force(
			"collide",
			d3
				.forceCollide<GraphNode>()
				.radius((d) => d.radius + COLLISION_PADDING)
				.strength(COLLISION_STRENGTH)
				.iterations(COLLISION_ITERATIONS),
		)
		.force("cluster", forceCluster(clusterCenters, CLUSTER_STRENGTH))
		.velocityDecay(VELOCITY_DECAY)
		.alphaDecay(ALPHA_DECAY)
		.alphaMin(ALPHA_MIN);

	return simulation;
}

// === Layout transitions ===

export function applyHierarchicalLayout(state: GraphState): void {
	const { simulation, nodes, width, height } = state;
	const HIERARCHY_TIERS: Record<string, number> = {
		standing: 0,
		top: 1,
		bottom: 2,
		leg_lock: 3,
		transitional: 1.5,
	};

	// Store current positions for animation
	const previousPositions = new Map(nodes.map((n) => [n.id, { x: n.x ?? 0, y: n.y ?? 0 }]));

	simulation.stop();

	// Compute target positions
	const tiers = new Map<number, GraphNode[]>();
	for (const node of nodes) {
		const tier = HIERARCHY_TIERS[node.category] ?? 1;
		if (!tiers.has(tier)) tiers.set(tier, []);
		tiers.get(tier)?.push(node);
	}

	const sortedTiers = [...tiers.entries()].sort((a, b) => a[0] - b[0]);
	const tierCount = sortedTiers.length;
	const verticalSpacing = height / (tierCount + 1);

	const targets = new Map<string, { x: number; y: number }>();

	for (let i = 0; i < sortedTiers.length; i++) {
		const tierNodes = sortedTiers[i][1];
		const horizontalSpacing = width / (tierNodes.length + 1);
		for (let j = 0; j < tierNodes.length; j++) {
			const node = tierNodes[j];
			targets.set(node.id, {
				x: horizontalSpacing * (j + 1),
				y: verticalSpacing * (i + 1),
			});
		}
	}

	// Animate interpolation over 750ms
	animateLayoutTransition(state, previousPositions, targets);
}

export function applyForceLayout(state: GraphState): void {
	const { simulation, nodes, links, width, height } = state;

	// Store current positions for animation
	const previousPositions = new Map(nodes.map((n) => [n.id, { x: n.x ?? 0, y: n.y ?? 0 }]));

	// Release all fixed positions
	for (const node of nodes) {
		node.fx = null;
		node.fy = null;
	}

	const clusterCenters = computeClusterCenters(width, height);

	simulation
		.force(
			"link",
			d3
				.forceLink<GraphNode, GraphLink>(links)
				.id((d) => d.id)
				.distance((d) => LINK_BASE_DISTANCE + d.techniqueCount * 5)
				.strength(LINK_STRENGTH),
		)
		.force(
			"charge",
			d3.forceManyBody<GraphNode>().strength(CHARGE_STRENGTH).distanceMax(CHARGE_DISTANCE_MAX),
		)
		.force("center", d3.forceCenter(width / 2, height / 2).strength(CENTER_STRENGTH))
		.force("cluster", forceCluster(clusterCenters, CLUSTER_STRENGTH))
		.alpha(0.8)
		.restart();
}

// === Smooth layout transition ===

function animateLayoutTransition(
	state: GraphState,
	from: Map<string, { x: number; y: number }>,
	to: Map<string, { x: number; y: number }>,
): void {
	const DURATION = 750;
	const start = performance.now();

	function tick(now: number): void {
		const elapsed = now - start;
		const t = Math.min(1, elapsed / DURATION);
		const ease = d3.easeCubicInOut(t);

		for (const node of state.nodes) {
			const fromPos = from.get(node.id) ?? { x: 0, y: 0 };
			const toPos = to.get(node.id) ?? fromPos;

			node.x = fromPos.x + (toPos.x - fromPos.x) * ease;
			node.y = fromPos.y + (toPos.y - fromPos.y) * ease;
			node.fx = node.x;
			node.fy = node.y;
		}

		// Trigger visual update via simulation tick event
		state.simulation.alpha(0.01).restart();

		if (t < 1) {
			requestAnimationFrame(tick);
		} else {
			// Keep positions fixed in hierarchical mode
			state.simulation.alphaTarget(0).alphaDecay(0.05);
		}
	}

	requestAnimationFrame(tick);
}

// === Build adjacency map for O(1) neighbor lookups ===

export function buildAdjacencyMap(links: GraphLink[]): Map<string, Set<string>> {
	const map = new Map<string, Set<string>>();

	for (const link of links) {
		const sourceId = typeof link.source === "string" ? link.source : (link.source as GraphNode).id;
		const targetId = typeof link.target === "string" ? link.target : (link.target as GraphNode).id;

		if (!map.has(sourceId)) map.set(sourceId, new Set());
		if (!map.has(targetId)) map.set(targetId, new Set());
		map.get(sourceId)?.add(targetId);
		map.get(targetId)?.add(sourceId);
	}

	return map;
}
