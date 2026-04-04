import "./mobile.css";
import { loadGraphData } from "./data-loader";
import {
	getCurrentLayout,
	highlightChain,
	highlightNode,
	resetHighlights,
	switchLayout,
} from "./graph";
import { isLearned, markLearned, unmarkLearned } from "./learning";
import { syncAfterLearn, syncAfterUnlearn } from "./supabase/sync-manager";
import "./mobile.css";
import { initSyncManager } from "./supabase/sync-manager";
import type { ActiveFilters, GraphData, Technique, TechniqueType } from "./types";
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
import { renderMobileLearningView } from "./ui/mobile/learning-mobile";
import { initSearchOverlay, openSearchOverlay } from "./ui/mobile/search-overlay";
import { initSearch } from "./ui/search";
import { closeSidebar, initSidebar, openSidebar } from "./ui/sidebar";
import { initMobileDetection, isMobile, onMobileChange } from "./utils/mobile";
import { renderMobileCardView } from "./views/mobile-card-view";
import { renderMobileListView } from "./views/mobile-list-view";
import {
	getActiveView,
	initViewSwitcher,
	notifyFiltersChanged,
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
] as const;

const DEFAULT_MOBILE_FILTERS: ActiveFilters = {
	giNogiMode: "both",
	types: new Set(),
};

// === Desktop init (existing behavior) ===

function initDesktopApp(data: GraphData): void {
	const container = document.getElementById("graph-container");
	if (!container) {
		throw new Error("Missing #graph-container element");
	}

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

	// Init filters — notify active view on change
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

// === Mobile init ===

function initMobileApp(data: GraphData): void {
	const container = document.getElementById("graph-container");
	if (!container) {
		throw new Error("Missing #graph-container element");
	}

	// 1. Init bottom sheet
	initBottomSheet();

	// 2. Position click handler — opens bottom sheet with position details
	const onPositionClick = (positionId: string): void => {
		const content = buildPositionContent(data, positionId);
		if (content) {
			openBottomSheet(content);
		}
	};

	// 3. Mobile view switcher function
	const switchMobileView = (view: BottomNavTab): void => {
		container.innerHTML = "";
		setActiveTab(view);

		switch (view) {
			case "cards":
				renderMobileCardView(container, data, DEFAULT_MOBILE_FILTERS, onPositionClick);
				break;
			case "list":
				renderMobileListView(container, data, DEFAULT_MOBILE_FILTERS, onPositionClick);
				break;
			case "tree":
				// Tree view reuses the list view with a different sorting approach
				renderMobileListView(container, data, DEFAULT_MOBILE_FILTERS, onPositionClick);
				break;
			case "learn":
				renderMobileLearningView(container, data, onPositionClick);
				break;
		}
	};

	// 4. Init bottom nav with callbacks
	initBottomNav(
		(view) => switchMobileView(view as BottomNavTab),
		() => openSearchOverlay(),
	);

	// 5. Init search overlay with data and onSelect callback
	initSearchOverlay(data, (id, kind) => {
		if (kind === "position") {
			onPositionClick(id);
		} else {
			const tech = data.techniques.find((t) => t.id === id);
			if (tech) {
				onPositionClick(tech.fromPosition);
			}
		}
	});

	// 6. Default to card view
	switchMobileView("cards");
}

// === Bottom sheet content builder ===

function buildPositionContent(data: GraphData, positionId: string): BottomSheetContent | null {
	const position = data.positions.find((p) => p.id === positionId);
	if (!position) return null;

	const techniques = data.techniques.filter((t) => t.fromPosition === positionId);
	const categoryColor = CATEGORY_COLORS[position.category] ?? "#9ca3af";

	const subtitle = `${capitalize(position.category.replace(/_/g, " "))} \u00B7 ${techniques.length} technique${techniques.length !== 1 ? "s" : ""}`;

	let html = "";

	// Position description
	if (position.description) {
		html += `<p style="color:var(--text-muted);margin-bottom:12px;line-height:1.5">${escapeHtml(position.description)}</p>`;
	}

	// Dominance indicator
	if (position.dominance) {
		html += `<div style="margin-bottom:12px"><span style="display:inline-block;padding:3px 10px;border-radius:12px;font-size:0.75rem;background:${categoryColor}20;color:${categoryColor};border:1px solid ${categoryColor}40">${escapeHtml(capitalize(position.dominance))}</span></div>`;
	}

	// Techniques grouped by type
	const grouped = groupTechniquesByType(techniques);
	for (const type of TYPE_ORDER) {
		const group = grouped.get(type);
		if (!group || group.length === 0) continue;

		const typeColor = TYPE_COLORS[type] ?? "#9ca3af";
		html += `<div style="margin-bottom:16px">`;
		html += `<h4 style="color:${typeColor};font-size:0.85rem;margin-bottom:8px;text-transform:capitalize">${escapeHtml(pluralizeType(type))} (${group.length})</h4>`;

		for (const tech of group) {
			html += buildTechniqueRow(tech);
		}

		html += "</div>";
	}

	return {
		title: position.name,
		subtitle,
		html,
	};
}

function buildTechniqueRow(tech: Technique): string {
	const typeColor = TYPE_COLORS[tech.type] ?? "#9ca3af";
	const learned = isLearned(tech.id);
	const checkedAttr = learned ? "checked" : "";

	let row = `<div class="bs-technique-row" style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06);display:flex;align-items:flex-start;gap:10px">`;

	// Learning toggle checkbox
	row += `<label style="flex-shrink:0;display:flex;align-items:center;cursor:pointer;min-height:28px">`;
	row += `<input type="checkbox" data-bs-learn-tech="${escapeHtml(tech.id)}" ${checkedAttr} style="width:18px;height:18px;cursor:pointer;accent-color:var(--accent)" />`;
	row += "</label>";

	// Technique info
	row += '<div style="flex:1;min-width:0">';
	row += `<div style="font-size:0.9rem;color:var(--text);margin-bottom:4px">${escapeHtml(tech.name)}</div>`;
	row += '<div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center">';

	// Type badge
	row += `<span style="display:inline-block;padding:2px 8px;border-radius:10px;font-size:0.7rem;background:${typeColor}20;color:${typeColor};border:1px solid ${typeColor}40">${escapeHtml(capitalize(tech.type))}</span>`;

	// Difficulty badge
	if (tech.difficulty) {
		const diffColor = DIFFICULTY_COLORS[tech.difficulty] ?? "#9ca3af";
		row += `<span style="display:inline-block;padding:2px 8px;border-radius:10px;font-size:0.7rem;border:1px solid ${diffColor};color:${diffColor}">${escapeHtml(capitalize(tech.difficulty))}</span>`;
	}

	// Gi/NoGi tags
	if (tech.gi) {
		row +=
			'<span style="display:inline-block;padding:2px 6px;border-radius:8px;font-size:0.65rem;background:rgba(15,52,96,0.5);color:var(--text-muted)">Gi</span>';
	}
	if (tech.noGi) {
		row +=
			'<span style="display:inline-block;padding:2px 6px;border-radius:8px;font-size:0.65rem;background:rgba(15,52,96,0.5);color:var(--text-muted)">No-Gi</span>';
	}

	row += "</div>";

	// Video link
	if (tech.videoUrl) {
		row += `<a href="${escapeHtml(tech.videoUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:4px;font-size:0.75rem;color:var(--accent);text-decoration:none">Watch video &#8599;</a>`;
	}

	row += "</div></div>";

	return row;
}

// === Helpers ===

function groupTechniquesByType(
	techniques: readonly Technique[],
): ReadonlyMap<TechniqueType, Technique[]> {
	const map = new Map<TechniqueType, Technique[]>();
	for (const tech of techniques) {
		const existing = map.get(tech.type);
		if (existing) {
			existing.push(tech);
		} else {
			map.set(tech.type, [tech]);
		}
	}
	return map;
}

function pluralizeType(type: string): string {
	const irregulars: Readonly<Record<string, string>> = {
		pass: "Passes",
		escape: "Escapes",
	};
	return irregulars[type] ?? `${capitalize(type)}s`;
}

// === Event delegation for learning toggles in bottom sheet ===

function attachBottomSheetLearnHandlers(): void {
	document.addEventListener("change", (e) => {
		const target = e.target as HTMLInputElement;
		if (!target.dataset.bsLearnTech) return;

		const techId = target.dataset.bsLearnTech;
		if (target.checked) {
			markLearned(techId);
			syncAfterLearn(techId, 3);
		} else {
			unmarkLearned(techId);
			syncAfterUnlearn(techId);
		}
	});
}

// === Entry point ===

async function init(): Promise<void> {
	const data = await loadGraphData();

	initMobileDetection();

	// Reload on mobile/desktop switch for clean state
	onMobileChange(() => window.location.reload());

	if (isMobile()) {
		initMobileApp(data);
		attachBottomSheetLearnHandlers();
	} else {
		initDesktopApp(data);
	}

	// Init cloud sync and auth UI (shared between mobile & desktop)
	initSyncManager();
	initAuthUI();

	console.log(`BJJ Knowledge Graph initialized (${isMobile() ? "mobile" : "desktop"})`);
}

init().catch((err) => console.error("Failed to initialize:", err));
