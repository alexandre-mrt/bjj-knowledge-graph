import type { GraphData, Technique } from "../types";
import { escapeHtml } from "../types";

interface FlowState {
	active: boolean;
	chain: Technique[];
	currentStep: number;
	sourceId: string;
}

let flowState: FlowState = {
	active: false,
	chain: [],
	currentStep: 0,
	sourceId: "",
};

let data: GraphData | null = null;
let onChainHighlight: ((nodeIds: string[], linkIds: string[]) => void) | null = null;
let onReset: (() => void) | null = null;

export function initFlowMode(
	graphData: GraphData,
	highlightHandler: (nodeIds: string[], linkIds: string[]) => void,
	resetHandler: () => void,
): void {
	data = graphData;
	onChainHighlight = highlightHandler;
	onReset = resetHandler;

	const toggleBtn = document.getElementById("flow-toggle");
	const prevBtn = document.getElementById("flow-prev");
	const nextBtn = document.getElementById("flow-next");
	const exitBtn = document.getElementById("flow-exit");

	if (toggleBtn) {
		toggleBtn.addEventListener("click", () => {
			flowState.active = !flowState.active;
			toggleBtn.classList.toggle("active", flowState.active);
			updateFlowPanel();

			if (!flowState.active) {
				exitFlowMode();
			}
		});
	}

	if (prevBtn) prevBtn.addEventListener("click", stepPrev);
	if (nextBtn) nextBtn.addEventListener("click", stepNext);
	if (exitBtn) exitBtn.addEventListener("click", exitFlowMode);
}

export function activateChainFromTechnique(techniqueId: string): void {
	if (!data) return;

	flowState.active = true;
	const toggleBtn = document.getElementById("flow-toggle");
	if (toggleBtn) toggleBtn.classList.add("active");

	const rootTech = data.techniques.find((t) => t.id === techniqueId);
	if (!rootTech) return;

	// Build chain: root technique + its attack_chains (depth 1)
	const chain: Technique[] = [rootTech];
	if (rootTech.attackChains) {
		for (const chainId of rootTech.attackChains) {
			const next = data.techniques.find((t) => t.id === chainId);
			if (next) chain.push(next);
		}
	}

	flowState = { active: true, chain, currentStep: 0, sourceId: techniqueId };
	updateFlowPanel();
	highlightCurrentChain();
}

function stepNext(): void {
	if (flowState.currentStep < flowState.chain.length - 1) {
		flowState.currentStep++;
		updateFlowPanel();
		highlightCurrentChain();
	}
}

function stepPrev(): void {
	if (flowState.currentStep > 0) {
		flowState.currentStep--;
		updateFlowPanel();
		highlightCurrentChain();
	}
}

function exitFlowMode(): void {
	flowState = { active: false, chain: [], currentStep: 0, sourceId: "" };

	const toggleBtn = document.getElementById("flow-toggle");
	if (toggleBtn) toggleBtn.classList.remove("active");

	updateFlowPanel();
	if (onReset) onReset();
}

function highlightCurrentChain(): void {
	if (!onChainHighlight || !data) return;

	// Collect all position nodes involved in the chain
	const nodeIds = new Set<string>();
	const linkIds = new Set<string>();

	for (const tech of flowState.chain) {
		nodeIds.add(tech.fromPosition);
		if (tech.toPosition) nodeIds.add(tech.toPosition);
	}

	// Find matching transitions
	for (const transition of data.transitions) {
		const matchesTech = transition.techniqueIds.some((tid) =>
			flowState.chain.some((c) => c.id === tid),
		);
		if (matchesTech) {
			linkIds.add(transition.id);
		}
	}

	onChainHighlight([...nodeIds], [...linkIds]);
}

function updateFlowPanel(): void {
	const panel = document.getElementById("flow-panel");
	if (!panel) return;

	if (!flowState.active || flowState.chain.length === 0) {
		panel.classList.add("hidden");
		return;
	}

	panel.classList.remove("hidden");

	const current = flowState.chain[flowState.currentStep];
	const info = document.getElementById("flow-info");
	if (info && current) {
		info.innerHTML = `
			<div class="flow-step-indicator">
				Step ${flowState.currentStep + 1} of ${flowState.chain.length}
			</div>
			<div class="flow-current-technique">
				<strong>${escapeHtml(current.name)}</strong>
				<span class="flow-type-tag">${escapeHtml(current.type)}</span>
			</div>
			<div class="flow-position-info">
				From: ${escapeHtml(positionName(current.fromPosition))}
				${current.toPosition ? ` → To: ${escapeHtml(positionName(current.toPosition))}` : ""}
			</div>
		`;
	}
}

function positionName(id: string): string {
	const pos = data?.positions.find((p) => p.id === id);
	return pos ? pos.name : id.replace(/_/g, " ");
}

export function isFlowModeActive(): boolean {
	return flowState.active;
}
