import { applyFilters, initGraph } from "../graph";
import type { ActiveFilters, GraphData, OnNodeClick } from "../types";
import { enableCardViewSwipe, enableLongPressLearn } from "../ui/mobile/gesture-integration";
import { isTouchDevice } from "../utils/mobile";
import { CATEGORY_ORDER, type CategoryTab, renderCardView } from "./card-view";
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
let activeCategory: CategoryTab = null;
let gestureCleanup: (() => void) | null = null;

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

	// Clean up previous gesture handlers
	cleanupGestures();

	activeView = viewName;
	updateViewButtons(viewName);
	updateGraphControlsVisibility(viewName);

	// Reset category when leaving cards view
	if (viewName !== "cards") {
		activeCategory = null;
	}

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

	const data = storedData;
	const filters = storedCallbacks.getActiveFilters();

	renderCardView(
		container,
		data,
		filters,
		(positionId) => {
			storedCallbacks?.onNodeClick(positionId);
		},
		{
			activeCategory,
			onCategoryChange: (category) => {
				activeCategory = category;
				cleanupGestures();
				container.innerHTML = "";
				renderCardViewWrapper(container);
			},
		},
	);

	// Attach gesture handlers on touch devices
	if (isTouchDevice()) {
		const cleanups: Array<() => void> = [];

		cleanups.push(
			enableCardViewSwipe(container, (direction) => {
				activeCategory = getAdjacentCategory(activeCategory, direction);
				cleanupGestures();
				container.innerHTML = "";
				renderCardViewWrapper(container);

				// Scroll active tab into view
				scrollActiveTabIntoView(container);
			}),
		);

		cleanups.push(enableLongPressLearn(container, data));

		gestureCleanup = () => {
			for (const fn of cleanups) fn();
		};
	}
}

// === Gesture helpers ===

function cleanupGestures(): void {
	if (gestureCleanup) {
		gestureCleanup();
		gestureCleanup = null;
	}
}

/** All tab options: null (All), then each category in order */
const TAB_ORDER: readonly CategoryTab[] = [null, ...CATEGORY_ORDER];

function getAdjacentCategory(current: CategoryTab, direction: "next" | "prev"): CategoryTab {
	const currentIndex = TAB_ORDER.indexOf(current);
	const idx = currentIndex === -1 ? 0 : currentIndex;

	if (direction === "next") {
		return TAB_ORDER[(idx + 1) % TAB_ORDER.length];
	}
	const prevIdx = idx - 1 < 0 ? TAB_ORDER.length - 1 : idx - 1;
	return TAB_ORDER[prevIdx];
}

function scrollActiveTabIntoView(container: HTMLElement): void {
	const activeTab = container.querySelector(".card-category-tab.active");
	if (activeTab) {
		activeTab.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
	}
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
