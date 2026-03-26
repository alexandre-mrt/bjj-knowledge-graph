import * as d3 from "d3";
import { polygonHull } from "d3-polygon";
import type { GraphLink, GraphNode, PositionCategory } from "../types";
import { CATEGORY_COLORS, THEME, TYPE_COLORS } from "../types";
import {
	ARROW_SIZE,
	type ClusterHull,
	type GraphState,
	LINK_OPACITY,
	type Particle,
} from "./graph-types";

// === SVG Defs: filters and markers ===

export function createDefs(defs: d3.Selection<SVGDefsElement, unknown, null, undefined>): void {
	createGlowFilters(defs);
	createArrowMarkers(defs);
}

function createGlowFilters(defs: d3.Selection<SVGDefsElement, unknown, null, undefined>): void {
	// Base glow
	const glow = defs
		.append("filter")
		.attr("id", "glow")
		.attr("x", "-50%")
		.attr("y", "-50%")
		.attr("width", "200%")
		.attr("height", "200%");
	glow.append("feGaussianBlur").attr("stdDeviation", "4").attr("result", "coloredBlur");
	const merge = glow.append("feMerge");
	merge.append("feMergeNode").attr("in", "coloredBlur");
	merge.append("feMergeNode").attr("in", "SourceGraphic");

	// Hover glow (stronger)
	const glowHover = defs
		.append("filter")
		.attr("id", "glow-hover")
		.attr("x", "-50%")
		.attr("y", "-50%")
		.attr("width", "200%")
		.attr("height", "200%");
	glowHover.append("feGaussianBlur").attr("stdDeviation", "8").attr("result", "coloredBlur");
	const mergeHover = glowHover.append("feMerge");
	mergeHover.append("feMergeNode").attr("in", "coloredBlur");
	mergeHover.append("feMergeNode").attr("in", "SourceGraphic");
}

function createArrowMarkers(defs: d3.Selection<SVGDefsElement, unknown, null, undefined>): void {
	for (const [type, color] of Object.entries(TYPE_COLORS)) {
		defs
			.append("marker")
			.attr("id", `arrow-${type}`)
			.attr("viewBox", "0 -4 8 8")
			.attr("refX", 20)
			.attr("refY", 0)
			.attr("markerWidth", ARROW_SIZE)
			.attr("markerHeight", ARROW_SIZE)
			.attr("orient", "auto")
			.append("path")
			.attr("d", "M0,-4L8,0L0,4")
			.attr("fill", color);
	}
}

// === Link number assignment for curved edges ===

export function assignLinkNumbers(links: GraphLink[]): Map<string, number> {
	const linkNums = new Map<string, number>();
	const linkCount: Record<string, number> = {};

	for (const link of links) {
		const sourceId = typeof link.source === "string" ? link.source : (link.source as GraphNode).id;
		const targetId = typeof link.target === "string" ? link.target : (link.target as GraphNode).id;
		const key = [sourceId, targetId].sort().join("-");

		linkCount[key] = (linkCount[key] ?? 0) + 1;
		const num = linkCount[key] % 2 === 0 ? linkCount[key] / 2 : -Math.ceil(linkCount[key] / 2);
		linkNums.set(link.id, num);
	}

	return linkNums;
}

// === Curved edge path generator ===

export function linkPath(d: GraphLink, linkNums: Map<string, number>): string {
	const source = d.source as GraphNode;
	const target = d.target as GraphNode;
	const sx = source.x ?? 0;
	const sy = source.y ?? 0;
	const tx = target.x ?? 0;
	const ty = target.y ?? 0;

	const linkNum = linkNums.get(d.id) ?? 0;

	// Straight line for single links (linkNum 0 or -1)
	if (linkNum === 0 || (linkNum === -1 && !d.bidirectional)) {
		return `M${sx},${sy}L${tx},${ty}`;
	}

	// Quadratic Bezier for bidirectional / multi-links
	const midX = (sx + tx) / 2;
	const midY = (sy + ty) / 2;
	const dx = tx - sx;
	const dy = ty - sy;
	const norm = Math.sqrt(dx * dx + dy * dy) || 1;

	const offset = 25 * linkNum;
	const cpX = midX + (dy / norm) * offset;
	const cpY = midY - (dx / norm) * offset;

	return `M${sx},${sy}Q${cpX},${cpY} ${tx},${ty}`;
}

// === Edge thickness ===

export function edgeStrokeWidth(d: GraphLink): number {
	return Math.min(5, 1 + d.techniqueCount * 0.5);
}

// === Cluster hull computation ===

const HULL_PADDING = 30;

export function computeClusterHulls(nodes: GraphNode[]): ClusterHull[] {
	const groups = d3.group(nodes, (d) => d.category);
	const hulls: ClusterHull[] = [];

	for (const [category, groupNodes] of groups) {
		if (groupNodes.length < 3) continue;

		// Add padded points in 8 directions per node for rounded hull
		const paddedPoints: [number, number][] = [];
		for (const node of groupNodes) {
			const nx = node.x ?? 0;
			const ny = node.y ?? 0;
			for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
				paddedPoints.push([
					nx + HULL_PADDING * Math.cos(angle),
					ny + HULL_PADDING * Math.sin(angle),
				]);
			}
		}

		const hull = polygonHull(paddedPoints);
		if (hull) {
			const line = d3.line().curve(d3.curveCatmullRomClosed.alpha(0.8));
			const path = line(hull);
			if (path) {
				hulls.push({ category, path });
			}
		}
	}

	return hulls;
}

// === Render cluster hulls ===

export function renderClusterHulls(state: GraphState): void {
	const { g, nodes } = state;

	// Remove old hulls
	g.selectAll(".cluster-hull").remove();

	const hullData = computeClusterHulls(nodes);
	const hullGroup = g.insert("g", ":first-child").attr("class", "cluster-hulls");

	state.hullElements = hullGroup
		.selectAll<SVGPathElement, ClusterHull>("path")
		.data(hullData)
		.join("path")
		.attr("class", "cluster-hull")
		.attr("d", (d) => d.path)
		.attr("fill", (d) => CATEGORY_COLORS[d.category as PositionCategory] ?? "#9ca3af")
		.attr("fill-opacity", 0.05)
		.attr("stroke", "none");
}

// === Update cluster hulls on tick ===

export function updateClusterHulls(state: GraphState): void {
	if (!state.hullElements) return;

	const hullData = computeClusterHulls(state.nodes);
	state.hullElements.data(hullData).attr("d", (d) => d.path);
}

// === Particle animation along edges ===

const MAX_PARTICLES = 30;
const PARTICLE_RADIUS = 2;
const PARTICLE_BASE_SPEED = 0.003;
const PARTICLE_SPAWN_CHANCE = 0.02;

export function startParticleAnimation(state: GraphState): void {
	const particles: Particle[] = [];
	const particleGroup = state.g
		.append("g")
		.attr("class", "particles")
		.attr("pointer-events", "none");

	function tick(): void {
		if (!state.linkElements) {
			state.particleAnimationId = requestAnimationFrame(tick);
			return;
		}

		// Spawn new particles
		if (particles.length < MAX_PARTICLES) {
			for (let i = 0; i < state.links.length; i++) {
				if (Math.random() < PARTICLE_SPAWN_CHANCE && particles.length < MAX_PARTICLES) {
					particles.push({
						linkIndex: i,
						t: 0,
						speed: PARTICLE_BASE_SPEED + Math.random() * 0.002,
						opacity: 0.4 + Math.random() * 0.2,
					});
				}
			}
		}

		// Update and cull
		for (let i = particles.length - 1; i >= 0; i--) {
			particles[i].t += particles[i].speed;
			if (particles[i].t > 1) {
				particles.splice(i, 1);
			}
		}

		// Render
		const circles = particleGroup.selectAll<SVGCircleElement, Particle>("circle").data(particles);

		circles.exit().remove();

		circles
			.enter()
			.append("circle")
			.attr("r", PARTICLE_RADIUS)
			.merge(circles)
			.attr("cx", (p) => {
				const link = state.links[p.linkIndex];
				if (!link) return 0;
				const s = link.source as GraphNode;
				const t = link.target as GraphNode;
				return (s.x ?? 0) + ((t.x ?? 0) - (s.x ?? 0)) * p.t;
			})
			.attr("cy", (p) => {
				const link = state.links[p.linkIndex];
				if (!link) return 0;
				const s = link.source as GraphNode;
				const t = link.target as GraphNode;
				return (s.y ?? 0) + ((t.y ?? 0) - (s.y ?? 0)) * p.t;
			})
			.attr("fill", (p) => {
				const link = state.links[p.linkIndex];
				return link
					? (TYPE_COLORS[link.primaryType] ?? TYPE_COLORS.transition)
					: TYPE_COLORS.transition;
			})
			.attr("opacity", (p) => p.opacity * (1 - p.t * 0.5));

		state.particleAnimationId = requestAnimationFrame(tick);
	}

	state.particleAnimationId = requestAnimationFrame(tick);
}

export function stopParticleAnimation(state: GraphState): void {
	if (state.particleAnimationId !== null) {
		cancelAnimationFrame(state.particleAnimationId);
		state.particleAnimationId = null;
	}
	state.g.selectAll(".particles").remove();
}
