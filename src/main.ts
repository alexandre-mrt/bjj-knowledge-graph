import { loadGraphData } from "./data-loader";
import {
	applyFilters,
	getCurrentLayout,
	highlightChain,
	highlightNode,
	resetHighlights,
	switchLayout,
} from "./graph";
import { registerPWA } from "./pwa-register";
import { initSyncManager } from "./supabase/sync-manager";
import { initAuthUI } from "./ui/auth-ui";
import { getActiveFilters, initFilters } from "./ui/filters";
import { activateChainFromTechnique, initFlowMode } from "./ui/flow-mode";
import { initLearningPanel } from "./ui/learning-panel";
import { initLegend } from "./ui/legend";
import { initMinimap } from "./ui/minimap";
import { initSearch } from "./ui/search";
import { closeSidebar, initSidebar, openSidebar } from "./ui/sidebar";
import {
	getActiveView,
	initViewSwitcher,
	notifyFiltersChanged,
	switchView,
} from "./views/view-switcher";

async function init(): Promise<void> {
	const data = await loadGraphData();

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

	// Init cloud sync and auth UI (no-op if Supabase not configured)
	initSyncManager();
	initAuthUI();

	// Register PWA service worker for offline support
	registerPWA();

	console.log("BJJ Knowledge Graph initialized");
}

init().catch((err) => console.error("Failed to initialize:", err));
