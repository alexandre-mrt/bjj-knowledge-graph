import { applyFilters, initGraph } from "../graph";
import type { ActiveFilters, GraphData, OnNodeClick } from "../types";
import { enableCardViewSwipe, enableLongPressLearn } from "../ui/mobile/gesture-integration";
import { renderMobileLearningView } from "../ui/mobile/learning-mobile";
import { isTouchDevice } from "../utils/mobile";
import { CATEGORY_ORDER, type CategoryTab, renderCardView } from "./card-view";
import { renderListView } from "./list-view";
import { renderMobileCardView } from "./mobile-card-view";
import { renderMobileListView } from "./mobile-list-view";
import { renderTreeView } from "./tree-view";

// === Types ===

export type ViewName = "graph" | "list" | "tree" | "cards" | "learn";

interface ViewSwitcherCallbacks {
	readonly onNodeClick: OnNodeClick;
	readonly getActiveFilters: () => ActiveFilters;
}

// === State ===

let activeView: ViewName = "graph";
let storedData: GraphData | null = null;
let storedCallbacks: ViewSwitcherCallbacks | null = null;
let mobileMode = false;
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

/** Enable or disable mobile rendering mode. */
export function setMobileMode(enabled: boolean): void {
	mobileMode = enabled;
}

export function switchView(viewName: ViewName): void {
	if (!storedData || !storedCallbacks) return;

	// Clean up previous gesture handlers
	cleanupGestures();

	// Graph view is not available on mobile -- redirect to cards
	const resolvedView = mobileMode && viewName === "graph" ? "cards" : viewName;

	// Learn view is mobile-only -- redirect to graph on desktop
	const finalView = !mobileMode && resolvedView === "learn" ? "graph" : resolvedView;

	activeView = finalView;
	updateViewButtons(finalView);
	updateGraphControlsVisibility(finalView);

	// Reset category when leaving cards view
	if (finalView !== "cards") {
		activeCategory = null;
	}

	const container = document.getElementById("graph-container");
	if (!container) return;

	container.innerHTML = "";

	if (mobileMode) {
		renderMobileView(container, finalView);
	} else {
		renderDesktopView(container, finalView);
	}
}

export function getActiveView(): ViewName {
	return activeView;
}

export function notifyFiltersChanged(filters: ActiveFilters): void {
	if (!storedData || !storedCallbacks) return;

	if (mobileMode) {
		notifyMobileFiltersChanged(filters);
	} else {
		notifyDesktopFiltersChanged(filters);
	}
}

// === Desktop rendering ===

function renderDesktopView(container: HTMLElement, viewName: ViewName): void {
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
		case "learn":
			// Learn is mobile-only; should not reach here due to redirect above
			break;
	}
}

function notifyDesktopFiltersChanged(filters: ActiveFilters): void {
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

// === Mobile rendering ===

function renderMobileView(container: HTMLElement, viewName: ViewName): void {
	if (!storedData || !storedCallbacks) return;

	const filters = storedCallbacks.getActiveFilters();
	const onNodeClick = storedCallbacks.onNodeClick;

	switch (viewName) {
		case "cards":
			renderMobileCardView(container, storedData, filters, (positionId) => {
				onNodeClick(positionId);
			});
			break;
		case "list":
			renderMobileListView(container, storedData, filters, (positionId) => {
				onNodeClick(positionId);
			});
			break;
		case "tree":
			renderTreeView(container, storedData, filters, (positionId) => {
				onNodeClick(positionId);
			});
			break;
		case "learn":
			renderMobileLearningView(container, storedData, (positionId) => {
				onNodeClick(positionId);
			});
			break;
		case "graph":
			// Should not reach here due to redirect, but fallback to cards
			renderMobileCardView(container, storedData, filters, (positionId) => {
				onNodeClick(positionId);
			});
			break;
	}
}

function notifyMobileFiltersChanged(filters: ActiveFilters): void {
	// Only card, list, and tree views respond to filter changes on mobile
	// Learn view manages its own filters internally
	if (activeView === "learn" || activeView === "graph") return;

	const container = document.getElementById("graph-container");
	if (!container) return;

	container.innerHTML = "";
	renderMobileView(container, activeView);
}

// === Internal desktop renderers ===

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

	// Attach gesture handlers on touch devices (desktop card view with touch)
	if (isTouchDevice()) {
		const cleanups: Array<() => void> = [];

		cleanups.push(
			enableCardViewSwipe(container, (direction) => {
				activeCategory = getAdjacentCategory(activeCategory, direction);
				cleanupGestures();
				container.innerHTML = "";
				renderCardViewWrapper(container);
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
