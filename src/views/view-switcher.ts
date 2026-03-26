import { applyFilters, initGraph } from "../graph";
import type { ActiveFilters, GraphData, OnNodeClick } from "../types";
import { renderListView } from "./list-view";

// === Types ===

export type ViewName = "graph" | "list" | "tree" | "cards";

interface ViewSwitcherCallbacks {
	readonly onNodeClick: OnNodeClick;
	readonly getActiveFilters: () => ActiveFilters;
}

// === State ===

let activeView: ViewName = "graph";
let storedData: GraphData | null = null;
let storedCallbacks: ViewSwitcherCallbacks | null = null;

// === Public API ===

export function initViewSwitcher(data: GraphData, callbacks: ViewSwitcherCallbacks): void {
	storedData = data;
	storedCallbacks = callbacks;

	const buttons = document.querySelectorAll<HTMLButtonElement>(".view-btn");
	for (const btn of buttons) {
		btn.addEventListener("click", () => {
			const view = btn.dataset.view as ViewName | undefined;
			if (view && view !== activeView) {
				switchView(view);
			}
		});
	}
}

export function switchView(viewName: ViewName): void {
	if (!storedData || !storedCallbacks) return;

	activeView = viewName;
	updateViewButtons(viewName);
	updateGraphControlsVisibility(viewName);

	const container = document.getElementById("graph-container");
	if (!container) return;

	container.innerHTML = "";

	switch (viewName) {
		case "graph":
			renderGraphView(container);
			break;
		case "list":
			renderListViewWrapper(container);
			break;
		case "tree":
			renderPlaceholder(container, "Tree View");
			break;
		case "cards":
			renderPlaceholder(container, "Cards View");
			break;
	}
}

export function getActiveView(): ViewName {
	return activeView;
}

export function notifyFiltersChanged(filters: ActiveFilters): void {
	if (!storedData || !storedCallbacks) return;

	switch (activeView) {
		case "graph":
			applyFilters(filters);
			break;
		case "list": {
			const container = document.getElementById("graph-container");
			if (container) {
				container.innerHTML = "";
				renderListViewWrapper(container);
			}
			break;
		}
		default:
			break;
	}
}

// === Internal renderers ===

function renderGraphView(container: HTMLElement): void {
	if (!storedData || !storedCallbacks) return;

	initGraph(container, storedData, storedCallbacks.onNodeClick);

	const filters = storedCallbacks.getActiveFilters();
	applyFilters(filters);
}

function renderListViewWrapper(container: HTMLElement): void {
	if (!storedData || !storedCallbacks) return;

	const filters = storedCallbacks.getActiveFilters();
	renderListView(container, storedData, filters, (positionId) => {
		storedCallbacks?.onNodeClick(positionId);
	});
}

function renderPlaceholder(container: HTMLElement, title: string): void {
	const wrapper = document.createElement("div");
	wrapper.style.cssText =
		"display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);font-size:18px;padding-top:60px;";
	wrapper.textContent = `${title} coming soon`;
	container.appendChild(wrapper);
}

// === DOM helpers ===

function updateViewButtons(viewName: ViewName): void {
	const buttons = document.querySelectorAll<HTMLButtonElement>(".view-btn");
	for (const btn of buttons) {
		btn.classList.toggle("active", btn.dataset.view === viewName);
	}
}

function updateGraphControlsVisibility(viewName: ViewName): void {
	const graphControls = document.querySelector<HTMLElement>(".graph-controls");
	if (graphControls) {
		graphControls.style.display = viewName === "graph" ? "" : "none";
	}
}
