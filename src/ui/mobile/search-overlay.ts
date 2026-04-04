import { CATEGORY_COLORS, TYPE_COLORS, capitalize, escapeHtml } from "../../types";
import type { GraphData, OnSearchSelect, Position, PositionCategory, Technique } from "../../types";
import "./search-overlay.css";

// === Constants ===

const STORAGE_KEY = "bjj_recent_searches";
const MAX_RECENT = 10;
const DEBOUNCE_MS = 200;
const MAX_RESULTS = 30;

// === Types ===

interface SearchEntry {
	id: string;
	name: string;
	kind: "position" | "technique";
	extra: string;
	badgeColor: string;
}

interface RecentSearch {
	query: string;
	id: string;
	kind: "position" | "technique";
}

// === State ===

let searchEntries: readonly SearchEntry[] = [];
let onSelectCallback: OnSearchSelect | null = null;
let overlayEl: HTMLElement | null = null;
let inputEl: HTMLInputElement | null = null;
let clearBtnEl: HTMLElement | null = null;
let recentSectionEl: HTMLElement | null = null;
let resultsSectionEl: HTMLElement | null = null;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let positionMap: ReadonlyMap<string, string> = new Map();

// === SVG Icons ===

const ARROW_LEFT_SVG =
	'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>';

const CLOSE_SVG =
	'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>';

const CLOCK_SVG =
	'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>';

const SMALL_CLOSE_SVG =
	'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>';

// === Public API ===

export function initSearchOverlay(data: GraphData, onSelect: OnSearchSelect): void {
	onSelectCallback = onSelect;
	positionMap = buildPositionMap(data.positions);
	searchEntries = buildSearchIndex(data);
	createDOM();
}

export function openSearchOverlay(): void {
	if (!overlayEl || !inputEl) return;
	overlayEl.classList.remove("hidden");
	inputEl.value = "";
	updateClearButton("");
	showRecent();
	hideResults();
	// Focus after animation frame so the overlay is visible
	requestAnimationFrame(() => {
		inputEl?.focus();
	});
}

export function closeSearchOverlay(): void {
	if (!overlayEl || !inputEl) return;
	inputEl.blur();
	overlayEl.classList.add("hidden");
}

export function isSearchOverlayOpen(): boolean {
	if (!overlayEl) return false;
	return !overlayEl.classList.contains("hidden");
}

// === DOM Construction ===

function createDOM(): void {
	overlayEl = document.createElement("div");
	overlayEl.id = "search-overlay";
	overlayEl.className = "search-overlay hidden";

	overlayEl.innerHTML = `
		<div class="search-overlay-header">
			<button class="search-overlay-back" aria-label="Close search">
				${ARROW_LEFT_SVG}
			</button>
			<input
				class="search-overlay-input"
				type="text"
				placeholder="Search positions & techniques..."
				autocomplete="off"
				autocorrect="off"
				autocapitalize="off"
				spellcheck="false"
			/>
			<button class="search-overlay-clear hidden" aria-label="Clear">
				${CLOSE_SVG}
			</button>
		</div>
		<div class="search-overlay-content">
			<div class="search-overlay-recent"></div>
			<div class="search-overlay-results hidden"></div>
		</div>
	`;

	document.body.appendChild(overlayEl);

	// Cache references
	inputEl = overlayEl.querySelector<HTMLInputElement>(".search-overlay-input");
	clearBtnEl = overlayEl.querySelector<HTMLElement>(".search-overlay-clear");
	recentSectionEl = overlayEl.querySelector<HTMLElement>(".search-overlay-recent");
	resultsSectionEl = overlayEl.querySelector<HTMLElement>(".search-overlay-results");

	bindEvents();
}

function bindEvents(): void {
	if (!overlayEl || !inputEl || !clearBtnEl) return;

	const backBtn = overlayEl.querySelector<HTMLElement>(".search-overlay-back");
	if (backBtn) {
		backBtn.addEventListener("click", closeSearchOverlay);
	}

	clearBtnEl.addEventListener("click", () => {
		if (!inputEl) return;
		inputEl.value = "";
		updateClearButton("");
		showRecent();
		hideResults();
		inputEl.focus();
	});

	inputEl.addEventListener("input", () => {
		if (!inputEl) return;
		const query = inputEl.value;
		updateClearButton(query);
		debouncedSearch(query);
	});

	// Close on Escape key
	overlayEl.addEventListener("keydown", (e: KeyboardEvent) => {
		if (e.key === "Escape") {
			closeSearchOverlay();
		}
	});
}

// === Search Logic ===

function debouncedSearch(query: string): void {
	if (debounceTimer !== null) {
		clearTimeout(debounceTimer);
	}

	const trimmed = query.trim();
	if (trimmed.length === 0) {
		showRecent();
		hideResults();
		return;
	}

	debounceTimer = setTimeout(() => {
		performSearch(trimmed);
	}, DEBOUNCE_MS);
}

function performSearch(query: string): void {
	const lower = query.toLowerCase();

	const results = searchEntries.filter(
		(entry) =>
			entry.name.toLowerCase().includes(lower) || entry.extra.toLowerCase().includes(lower),
	);

	const limited = results.slice(0, MAX_RESULTS);
	hideRecent();
	renderResults(limited, query);
}

// === Results Rendering ===

function renderResults(results: readonly SearchEntry[], query: string): void {
	if (!resultsSectionEl) return;

	if (results.length === 0) {
		resultsSectionEl.innerHTML = `
			<div class="search-overlay-no-results">
				No results for "${escapeHtml(query)}"
			</div>
		`;
		resultsSectionEl.classList.remove("hidden");
		return;
	}

	resultsSectionEl.innerHTML = results.map(renderResultRow).join("");
	resultsSectionEl.classList.remove("hidden");

	// Bind click handlers via event delegation
	resultsSectionEl.addEventListener("click", handleResultClick, {
		once: true,
	});
}

function renderResultRow(entry: SearchEntry): string {
	const badgeLabel = entry.kind === "position" ? "POS" : "TECH";
	const bgColor = hexToRgba(entry.badgeColor, 0.2);
	const textColor = entry.badgeColor;

	return `
		<div class="search-overlay-result"
			 data-id="${escapeHtml(entry.id)}"
			 data-kind="${entry.kind}"
			 data-name="${escapeHtml(entry.name)}">
			<span class="search-overlay-badge"
				  style="background:${bgColor};color:${textColor}">
				${badgeLabel}
			</span>
			<div class="search-overlay-result-info">
				<span class="search-overlay-result-name">${escapeHtml(entry.name)}</span>
				${entry.extra ? `<span class="search-overlay-result-extra">${escapeHtml(entry.extra)}</span>` : ""}
			</div>
		</div>
	`;
}

function handleResultClick(e: Event): void {
	const target = (e.target as HTMLElement).closest<HTMLElement>(".search-overlay-result");
	if (!target) {
		// Re-bind if click was not on a result
		resultsSectionEl?.addEventListener("click", handleResultClick, {
			once: true,
		});
		return;
	}

	const id = target.dataset.id;
	const kind = target.dataset.kind as "position" | "technique" | undefined;
	const name = target.dataset.name;

	if (!id || !kind) return;

	addRecentSearch({ query: name ?? "", id, kind });

	if (onSelectCallback) {
		onSelectCallback(id, kind);
	}
	closeSearchOverlay();
}

// === Recent Searches ===

function loadRecentSearches(): readonly RecentSearch[] {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return [];
		const parsed: unknown = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter(isValidRecentSearch);
	} catch {
		return [];
	}
}

function isValidRecentSearch(item: unknown): item is RecentSearch {
	if (typeof item !== "object" || item === null) return false;
	const obj = item as Record<string, unknown>;
	return (
		typeof obj.query === "string" &&
		typeof obj.id === "string" &&
		(obj.kind === "position" || obj.kind === "technique")
	);
}

function saveRecentSearches(searches: readonly RecentSearch[]): void {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(searches));
	} catch {
		// localStorage may be full or unavailable; silently skip
	}
}

function addRecentSearch(entry: RecentSearch): void {
	if (!entry.query.trim()) return;
	const existing = loadRecentSearches();
	// Remove duplicate by id
	const filtered = existing.filter((r) => r.id !== entry.id);
	const updated = [entry, ...filtered].slice(0, MAX_RECENT);
	saveRecentSearches(updated);
}

function removeRecentSearch(id: string): void {
	const existing = loadRecentSearches();
	const updated = existing.filter((r) => r.id !== id);
	saveRecentSearches(updated);
	showRecent();
}

function clearAllRecentSearches(): void {
	saveRecentSearches([]);
	showRecent();
}

function showRecent(): void {
	if (!recentSectionEl) return;

	const recent = loadRecentSearches();

	if (recent.length === 0) {
		recentSectionEl.innerHTML = "";
		recentSectionEl.classList.add("hidden");
		return;
	}

	recentSectionEl.innerHTML = `
		<div class="search-overlay-recent-header">
			<span class="search-overlay-recent-title">Recent</span>
			<button class="search-overlay-clear-all" type="button">Clear all</button>
		</div>
		${recent.map(renderRecentItem).join("")}
	`;
	recentSectionEl.classList.remove("hidden");

	// Bind clear all
	const clearAllBtn = recentSectionEl.querySelector<HTMLElement>(".search-overlay-clear-all");
	if (clearAllBtn) {
		clearAllBtn.addEventListener("click", clearAllRecentSearches);
	}

	// Bind individual items
	const items = recentSectionEl.querySelectorAll<HTMLElement>(".search-overlay-recent-item");
	for (const item of items) {
		// Tap on row -> fill input and search
		item.addEventListener("click", (e) => {
			const removeBtn = (e.target as HTMLElement).closest(".search-overlay-recent-remove");
			if (removeBtn) return; // handled separately

			const id = item.dataset.id;
			const kind = item.dataset.kind as "position" | "technique" | undefined;
			if (!id || !kind || !onSelectCallback) return;

			onSelectCallback(id, kind);
			closeSearchOverlay();
		});

		// Remove button
		const removeBtn = item.querySelector<HTMLElement>(".search-overlay-recent-remove");
		if (removeBtn) {
			removeBtn.addEventListener("click", (e) => {
				e.stopPropagation();
				const id = item.dataset.id;
				if (id) removeRecentSearch(id);
			});
		}
	}
}

function renderRecentItem(entry: RecentSearch): string {
	return `
		<div class="search-overlay-recent-item"
			 data-id="${escapeHtml(entry.id)}"
			 data-kind="${entry.kind}">
			<span class="search-overlay-recent-icon">${CLOCK_SVG}</span>
			<span class="search-overlay-recent-text">${escapeHtml(entry.query)}</span>
			<button class="search-overlay-recent-remove" aria-label="Remove" type="button">
				${SMALL_CLOSE_SVG}
			</button>
		</div>
	`;
}

function hideRecent(): void {
	if (!recentSectionEl) return;
	recentSectionEl.classList.add("hidden");
}

function hideResults(): void {
	if (!resultsSectionEl) return;
	resultsSectionEl.innerHTML = "";
	resultsSectionEl.classList.add("hidden");
}

// === Index Building ===

function buildPositionMap(positions: readonly Position[]): ReadonlyMap<string, string> {
	const map = new Map<string, string>();
	for (const p of positions) {
		map.set(p.id, p.name);
	}
	return map;
}

function buildSearchIndex(data: GraphData): readonly SearchEntry[] {
	const positionEntries: SearchEntry[] = data.positions.map((p) => ({
		id: p.id,
		name: p.name,
		kind: "position" as const,
		extra: capitalize(p.category.replace("_", " ")),
		badgeColor: CATEGORY_COLORS[p.category as PositionCategory] ?? "#9ca3af",
	}));

	const techniqueEntries: SearchEntry[] = data.techniques.map((t) => ({
		id: t.id,
		name: t.name,
		kind: "technique" as const,
		extra: buildTechniqueExtra(t),
		badgeColor: TYPE_COLORS[t.type] ?? "#9ca3af",
	}));

	return [...positionEntries, ...techniqueEntries];
}

function buildTechniqueExtra(tech: Technique): string {
	const typeName = capitalize(tech.type);
	const fromName = positionMap.get(tech.fromPosition) ?? "";
	if (fromName) {
		return `${typeName} from ${fromName}`;
	}
	return typeName;
}

// === Helpers ===

function updateClearButton(query: string): void {
	if (!clearBtnEl) return;
	if (query.length > 0) {
		clearBtnEl.classList.remove("hidden");
	} else {
		clearBtnEl.classList.add("hidden");
	}
}

function hexToRgba(hex: string, alpha: number): string {
	const r = Number.parseInt(hex.slice(1, 3), 16);
	const g = Number.parseInt(hex.slice(3, 5), 16);
	const b = Number.parseInt(hex.slice(5, 7), 16);
	return `rgba(${r},${g},${b},${alpha})`;
}
