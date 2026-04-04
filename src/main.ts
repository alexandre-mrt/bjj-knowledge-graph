import { loadGraphData } from "./data-loader";
import {
	applyFilters,
	getCurrentLayout,
	highlightChain,
	highlightNode,
	resetHighlights,
	switchLayout,
} from "./graph";
import { initSyncManager } from "./supabase/sync-manager";
import type { GraphData, TechniqueType } from "./types";
import { CATEGORY_COLORS, DIFFICULTY_COLORS, TYPE_COLORS, capitalize, escapeHtml } from "./types";
import { initAuthUI } from "./ui/auth-ui";
import { getActiveFilters, initFilters } from "./ui/filters";
import { activateChainFromTechnique, initFlowMode } from "./ui/flow-mode";
import { initLearningPanel } from "./ui/learning-panel";
import { initLegend } from "./ui/legend";
import { initMinimap } from "./ui/minimap";
import type { BottomNavTab } from "./ui/mobile/bottom-nav";
import { initBottomNav, setActiveTab } from "./ui/mobile/bottom-nav";
import {
	type BottomSheetContent,
	initBottomSheet,
	openBottomSheet,
} from "./ui/mobile/bottom-sheet";
import { initSearchOverlay, openSearchOverlay } from "./ui/mobile/search-overlay";
import { initSearch } from "./ui/search";
import { closeSidebar, initSidebar, openSidebar } from "./ui/sidebar";
import { initMobileDetection, isMobile, onMobileChange } from "./utils/mobile";
import {
	getActiveView,
	initViewSwitcher,
	notifyFiltersChanged,
	setMobileMode,
	switchView,
} from "./views/view-switcher";

// === Constants ===

const TYPE_ORDER: readonly TechniqueType[] = [
	"submission",
	"sweep",
	"escape",
	"pass",
	"takedown",
	"transition",
];

// === Entry point ===

async function init(): Promise<void> {
	const data = await loadGraphData();

	const container = document.getElementById("graph-container");
	if (!container) {
		throw new Error("Missing #graph-container element");
	}

	// Detect mobile first (sets CSS classes on <html>)
	initMobileDetection();

	if (isMobile()) {
		initMobileApp(data, container);
	} else {
		initDesktopApp(data, container);
	}

	// Init cloud sync and auth UI (no-op if Supabase not configured)
	initSyncManager();
	initAuthUI();

	// Handle responsive switching (desktop <-> mobile on resize/orientation)
	onMobileChange((nowMobile) => {
		// Full reload is the simplest safe approach for this edge case
		console.log(`Viewport changed to ${nowMobile ? "mobile" : "desktop"}, reloading...`);
		window.location.reload();
	});

	console.log(`BJJ Knowledge Graph initialized (${isMobile() ? "mobile" : "desktop"})`);
}

// === Desktop initialization ===

function initDesktopApp(data: GraphData, container: HTMLElement): void {
	setMobileMode(false);

	// Init sidebar with technique-to-flow handler + position navigate handler
	initSidebar(
		data,
		(techniqueId) => {
			closeSidebar();
			activateChainFromTechnique(techniqueId);
		},
		(positionId) => {
			highlightNode(positionId);
			openSidebar(positionId);
		},
	);

	// Init view switcher (handles graph init internally)
	initViewSwitcher(data, {
		onNodeClick: (nodeId) => {
			openSidebar(nodeId);
			if (getActiveView() === "graph") {
				highlightNode(nodeId);
			}
		},
		getActiveFilters,
	});

	// Render the default graph view
	switchView("graph");

	// Init filters -- notify active view on change
	initFilters((filters) => {
		notifyFiltersChanged(filters);
	});

	// Init search
	initSearch(data, (id, kind) => {
		if (!id) {
			if (getActiveView() === "graph") {
				resetHighlights();
			}
			return;
		}

		if (kind === "position") {
			if (getActiveView() === "graph") {
				highlightNode(id);
			}
			openSidebar(id);
		} else {
			const tech = data.techniques.find((t) => t.id === id);
			if (tech) {
				if (getActiveView() === "graph") {
					highlightNode(tech.fromPosition);
				}
				openSidebar(tech.fromPosition);
			}
		}
	});

	// Init flow mode
	initFlowMode(
		data,
		(nodeIds, linkIds) => {
			highlightChain(nodeIds, linkIds);
		},
		() => {
			resetHighlights();
		},
	);

	// Layout toggle
	const layoutBtn = document.getElementById("layout-toggle");
	if (layoutBtn) {
		layoutBtn.addEventListener("click", () => {
			const current = getCurrentLayout();
			const next = current === "force" ? "hierarchical" : "force";
			switchLayout(next);
			layoutBtn.textContent = next === "force" ? "Force Layout" : "Hierarchy Layout";
		});
	}

	// Init learning panel
	initLearningPanel(data, (positionId) => {
		highlightNode(positionId);
		openSidebar(positionId);
	});

	// Init legend and minimap
	initLegend();
	initMinimap();
}

// === Mobile initialization ===

function initMobileApp(data: GraphData, _container: HTMLElement): void {
	setMobileMode(true);

	// Init bottom sheet (position detail panel, replaces sidebar)
	initBottomSheet();

	// Init view switcher with mobile node click handler
	initViewSwitcher(data, {
		onNodeClick: (nodeId) => {
			openPositionSheet(data, nodeId);
		},
		getActiveFilters,
	});

	// Init bottom nav with tab change + search tap handlers
	initBottomNav(
		(tab: string) => {
			const viewName = tab as BottomNavTab;
			switchView(viewName);
		},
		() => {
			openSearchOverlay();
		},
	);

	// Init search overlay with mobile-aware selection handler
	initSearchOverlay(data, (id, kind) => {
		if (kind === "position") {
			openPositionSheet(data, id);
		} else {
			const tech = data.techniques.find((t) => t.id === id);
			if (tech) {
				openPositionSheet(data, tech.fromPosition);
			}
		}
	});

	// Init filters -- notify active view on change
	initFilters((filters) => {
		notifyFiltersChanged(filters);
	});

	// Default to card view on mobile
	setActiveTab("cards");
	switchView("cards");
}

// === Bottom sheet position detail ===

function openPositionSheet(data: GraphData, positionId: string): void {
	const position = data.positions.find((p) => p.id === positionId);
	if (!position) return;

	const techniques = data.techniques.filter((t) => t.fromPosition === positionId);

	const categoryColor = CATEGORY_COLORS[position.category] ?? "#9ca3af";
	const giTag = position.gi && position.noGi ? "Universal" : position.gi ? "Gi" : "No-Gi";

	let html = `
		<div class="sheet-meta">
			<span class="sheet-category-badge" style="background:${categoryColor}20;color:${categoryColor};border:1px solid ${categoryColor}40">
				${escapeHtml(capitalize(position.category.replace(/_/g, " ")))}
			</span>
			<span class="sheet-gi-tag">${escapeHtml(giTag)}</span>
			${position.dominance ? `<span class="sheet-dominance">${escapeHtml(position.dominance)}</span>` : ""}
		</div>
	`;

	if (position.description) {
		html += `<p class="sheet-description">${escapeHtml(position.description)}</p>`;
	}

	if (techniques.length > 0) {
		html += `<h4 class="sheet-section-title">Techniques (${techniques.length})</h4>`;
		html += buildTechniqueListHtml(techniques);
	} else {
		html += '<p class="sheet-empty">No techniques for this position.</p>';
	}

	const content: BottomSheetContent = {
		title: position.name,
		subtitle: `${techniques.length} technique${techniques.length !== 1 ? "s" : ""}`,
		html,
	};

	openBottomSheet(content);
}

function buildTechniqueListHtml(techniques: readonly GraphData["techniques"][number][]): string {
	// Group by type
	const grouped = new Map<TechniqueType, typeof techniques>();
	for (const tech of techniques) {
		const existing = grouped.get(tech.type) ?? [];
		grouped.set(tech.type, [...existing, tech]);
	}

	let html = "";
	for (const type of TYPE_ORDER) {
		const group = grouped.get(type);
		if (!group || group.length === 0) continue;

		const color = TYPE_COLORS[type] ?? "#9ca3af";
		html += `<div class="sheet-type-group">`;
		html += `<h5 class="sheet-type-title" style="color:${color}">${escapeHtml(capitalize(type))}s (${group.length})</h5>`;

		for (const tech of group) {
			html += buildSheetTechniqueItem(tech, color);
		}

		html += "</div>";
	}

	return html;
}

function buildSheetTechniqueItem(tech: GraphData["techniques"][number], typeColor: string): string {
	const diffColor = DIFFICULTY_COLORS[tech.difficulty ?? ""] ?? "";
	const diffBadge = tech.difficulty
		? `<span class="sheet-diff-badge" style="border-color:${diffColor};color:${diffColor}">${escapeHtml(tech.difficulty)}</span>`
		: "";

	return `
		<div class="sheet-technique-item">
			<span class="sheet-technique-name">${escapeHtml(tech.name)}</span>
			<div class="sheet-technique-badges">
				<span class="sheet-type-badge" style="background:${typeColor}20;color:${typeColor};border:1px solid ${typeColor}40">${escapeHtml(capitalize(tech.type))}</span>
				${diffBadge}
			</div>
			${tech.description ? `<p class="sheet-technique-desc">${escapeHtml(tech.description)}</p>` : ""}
		</div>
	`;
}

init().catch((err) => console.error("Failed to initialize:", err));
