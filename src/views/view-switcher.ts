import { applyFilters, initGraph } from "../graph";
import type { ActiveFilters, GraphData, OnNodeClick } from "../types";
import { renderCardView } from "./card-view";
import { renderListView } from "./list-view";
import { renderTreeView } from "./tree-view";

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
			try {
				renderGraphView(container);
			} catch (e) {
				console.error("Graph render failed:", e);
			}
			break;
		case "list":
			renderListViewWrapper(container);
			break;
		case "tree":
			renderTreeViewWrapper(container);
			break;
		case "cards":
			renderCardViewWrapper(container);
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
		case "tree": {
			const treeContainer = document.getElementById("graph-container");
			if (treeContainer) {
				treeContainer.innerHTML = "";
				renderTreeViewWrapper(treeContainer);
			}
			break;
		}
		case "cards": {
			const cardContainer = document.getElementById("graph-container");
			if (cardContainer) {
				cardContainer.innerHTML = "";
				renderCardViewWrapper(cardContainer);
			}
			break;
		}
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

function renderTreeViewWrapper(container: HTMLElement): void {
	if (!storedData || !storedCallbacks) return;

	const filters = storedCallbacks.getActiveFilters();
	renderTreeView(container, storedData, filters, (positionId) => {
		storedCallbacks?.onNodeClick(positionId);
	});
}

function renderCardViewWrapper(container: HTMLElement): void {
	if (!storedData || !storedCallbacks) return;

	const filters = storedCallbacks.getActiveFilters();
	renderCardView(container, storedData, filters, (positionId) => {
		storedCallbacks?.onNodeClick(positionId);
	});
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
