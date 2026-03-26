import { getMinimapData, getSimulation } from "../graph";

const MINIMAP_SIZE = 150;
const MINIMAP_PADDING = 10;

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let animFrameId = 0;

export function initMinimap(): void {
	const container = document.getElementById("minimap");
	if (!container) return;

	canvas = document.createElement("canvas");
	canvas.width = MINIMAP_SIZE;
	canvas.height = MINIMAP_SIZE;
	canvas.className = "minimap-canvas";
	container.appendChild(canvas);

	ctx = canvas.getContext("2d");
	if (!ctx) return;

	// Start rendering when simulation ticks
	const sim = getSimulation();
	if (sim) {
		sim.on("tick.minimap", drawMinimap);
	}

	// Also start an animation frame loop for continuous updates
	startLoop();
}

function startLoop(): void {
	function loop(): void {
		drawMinimap();
		animFrameId = requestAnimationFrame(loop);
	}
	animFrameId = requestAnimationFrame(loop);
}

export function stopMinimap(): void {
	if (animFrameId) cancelAnimationFrame(animFrameId);
}

function drawMinimap(): void {
	if (!ctx || !canvas) return;

	const data = getMinimapData();
	if (data.nodes.length === 0) return;

	// Find bounds
	let minX = Number.POSITIVE_INFINITY;
	let maxX = Number.NEGATIVE_INFINITY;
	let minY = Number.POSITIVE_INFINITY;
	let maxY = Number.NEGATIVE_INFINITY;

	for (const n of data.nodes) {
		if (n.x < minX) minX = n.x;
		if (n.x > maxX) maxX = n.x;
		if (n.y < minY) minY = n.y;
		if (n.y > maxY) maxY = n.y;
	}

	const rangeX = maxX - minX || 1;
	const rangeY = maxY - minY || 1;
	const usable = MINIMAP_SIZE - MINIMAP_PADDING * 2;
	const scale = Math.min(usable / rangeX, usable / rangeY);

	const offsetX = MINIMAP_PADDING + (usable - rangeX * scale) / 2;
	const offsetY = MINIMAP_PADDING + (usable - rangeY * scale) / 2;

	function toX(x: number): number {
		return (x - minX) * scale + offsetX;
	}
	function toY(y: number): number {
		return (y - minY) * scale + offsetY;
	}

	// Clear
	ctx.clearRect(0, 0, MINIMAP_SIZE, MINIMAP_SIZE);

	// Background
	ctx.fillStyle = "rgba(22, 33, 62, 0.8)";
	ctx.fillRect(0, 0, MINIMAP_SIZE, MINIMAP_SIZE);

	// Links
	ctx.strokeStyle = "rgba(224, 224, 224, 0.15)";
	ctx.lineWidth = 0.5;
	for (const l of data.links) {
		ctx.beginPath();
		ctx.moveTo(toX(l.x1), toY(l.y1));
		ctx.lineTo(toX(l.x2), toY(l.y2));
		ctx.stroke();
	}

	// Nodes
	for (const n of data.nodes) {
		ctx.beginPath();
		ctx.arc(toX(n.x), toY(n.y), Math.max(1.5, n.r), 0, Math.PI * 2);
		ctx.fillStyle = n.color;
		ctx.fill();
	}
}
