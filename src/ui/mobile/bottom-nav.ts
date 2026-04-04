/**
 * Bottom navigation bar for mobile viewport.
 *
 * Provides tab-based navigation between views (cards, list, tree, learn)
 * plus a search action button. Hidden on desktop via CSS media query.
 */

import "./bottom-nav.css";

// === Types ===

export type BottomNavTab = "cards" | "list" | "tree" | "learn";

interface TabConfig {
	readonly tab: BottomNavTab;
	readonly label: string;
	readonly icon: string;
}

// === Constants ===

const NAV_ID = "bottom-nav";

const TABS: readonly TabConfig[] = [
	{
		tab: "cards",
		label: "Cards",
		icon: `<svg class="bottom-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
	},
	{
		tab: "list",
		label: "List",
		icon: `<svg class="bottom-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>`,
	},
	{
		tab: "tree",
		label: "Tree",
		icon: `<svg class="bottom-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="3" x2="12" y2="10"/><line x1="12" y1="10" x2="6" y2="16"/><line x1="12" y1="10" x2="18" y2="16"/><circle cx="12" cy="3" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>`,
	},
	{
		tab: "learn",
		label: "Learn",
		icon: `<svg class="bottom-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
	},
] as const;

const SEARCH_ICON = `<svg class="bottom-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;

// === State ===

let navElement: HTMLElement | null = null;

// === Public API ===

export function initBottomNav(
	onViewChange: (view: string) => void,
	onSearchClick: () => void,
): void {
	if (document.getElementById(NAV_ID)) return;

	const nav = document.createElement("nav");
	nav.id = NAV_ID;
	nav.className = "bottom-nav";

	// Create tab buttons
	for (const config of TABS) {
		const button = createTabButton(config, onViewChange);
		nav.appendChild(button);
	}

	// Create search button
	const searchBtn = document.createElement("button");
	searchBtn.className = "bottom-nav-search";
	searchBtn.setAttribute("aria-label", "Search");
	searchBtn.innerHTML = SEARCH_ICON;
	searchBtn.addEventListener("click", onSearchClick);
	nav.appendChild(searchBtn);

	document.body.appendChild(nav);
	navElement = nav;
}

export function setActiveTab(tab: BottomNavTab): void {
	if (!navElement) return;

	const buttons = navElement.querySelectorAll<HTMLButtonElement>(".bottom-nav-tab");
	for (const btn of buttons) {
		btn.classList.toggle("active", btn.dataset.tab === tab);
	}
}

export function showBottomNav(): void {
	if (!navElement) return;
	navElement.classList.remove("hidden");
}

export function hideBottomNav(): void {
	if (!navElement) return;
	navElement.classList.add("hidden");
}

// === Internal ===

function createTabButton(
	config: TabConfig,
	onViewChange: (view: string) => void,
): HTMLButtonElement {
	const button = document.createElement("button");
	button.className = "bottom-nav-tab";
	button.dataset.tab = config.tab;

	// First tab (cards) is active by default
	if (config.tab === "cards") {
		button.classList.add("active");
	}

	button.innerHTML = `${config.icon}<span class="bottom-nav-label">${config.label}</span>`;

	button.addEventListener("click", () => {
		setActiveTab(config.tab);
		onViewChange(config.tab);
	});

	return button;
}
