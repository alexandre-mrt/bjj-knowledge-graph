import type {
	ActiveFilters,
	GiNogiMode,
	GraphData,
	Position,
	PositionCategory,
	Technique,
	TechniqueType,
} from "../types";
import { CATEGORY_COLORS, DIFFICULTY_COLORS, TYPE_COLORS, capitalize, escapeHtml } from "../types";
import "./mobile-list-view.css";

// === Constants ===

const DEBOUNCE_MS = 200;

const TECHNIQUE_TYPES: readonly TechniqueType[] = [
	"submission",
	"sweep",
	"escape",
	"pass",
	"takedown",
	"transition",
] as const;

const GI_NOGI_MODES: readonly { readonly value: GiNogiMode; readonly label: string }[] = [
	{ value: "gi", label: "Gi" },
	{ value: "both", label: "Both" },
	{ value: "nogi", label: "No-Gi" },
] as const;

const CATEGORY_ORDER: readonly PositionCategory[] = [
	"standing",
	"top",
	"bottom",
	"leg_lock",
	"transitional",
] as const;

// === State ===

interface MobileListState {
	searchQuery: string;
	giNogiMode: GiNogiMode;
	activeTypes: Set<TechniqueType>;
	collapsedSections: Set<string>;
}

let state: MobileListState = {
	searchQuery: "",
	giNogiMode: "both",
	activeTypes: new Set<TechniqueType>(),
	collapsedSections: new Set<string>(),
};

let debounceTimer: ReturnType<typeof setTimeout> | null = null;

// === Public API ===

export function renderMobileListView(
	container: HTMLElement,
	data: GraphData,
	filters: ActiveFilters,
	onTechniqueClick: (positionId: string) => void,
): void {
	state = {
		searchQuery: "",
		giNogiMode: filters.giNogiMode,
		activeTypes: new Set(filters.types),
		collapsedSections: new Set<string>(),
	};

	const wrapper = document.createElement("div");
	wrapper.className = "mobile-list-view";

	const searchBar = buildSearchBar(wrapper, data, onTechniqueClick);
	const chipsRow = buildFilterChips(wrapper, data, onTechniqueClick);
	const listContainer = document.createElement("div");
	listContainer.className = "mlist-sections";

	wrapper.appendChild(searchBar);
	wrapper.appendChild(chipsRow);
	wrapper.appendChild(listContainer);
	container.appendChild(wrapper);

	renderSections(listContainer, data, onTechniqueClick);
}

// === Search Bar ===

function buildSearchBar(
	wrapper: HTMLElement,
	data: GraphData,
	onTechniqueClick: (positionId: string) => void,
): HTMLElement {
	const bar = document.createElement("div");
	bar.className = "mlist-search-bar";

	const inputWrapper = document.createElement("div");
	inputWrapper.className = "mlist-search-input-wrapper";

	const input = document.createElement("input");
	input.type = "text";
	input.className = "mlist-search-input";
	input.placeholder = "Search techniques...";

	const clearBtn = document.createElement("button");
	clearBtn.type = "button";
	clearBtn.className = "mlist-search-clear";
	clearBtn.textContent = "\u00D7";

	input.addEventListener("input", () => {
		if (debounceTimer !== null) {
			clearTimeout(debounceTimer);
		}
		debounceTimer = setTimeout(() => {
			state = { ...state, searchQuery: input.value.trim().toLowerCase() };
			updateClearButtonVisibility(clearBtn, input.value);
			rerenderSections(wrapper, data, onTechniqueClick);
		}, DEBOUNCE_MS);
	});

	clearBtn.addEventListener("click", () => {
		input.value = "";
		state = { ...state, searchQuery: "" };
		updateClearButtonVisibility(clearBtn, "");
		rerenderSections(wrapper, data, onTechniqueClick);
	});

	inputWrapper.appendChild(input);
	inputWrapper.appendChild(clearBtn);
	bar.appendChild(inputWrapper);

	return bar;
}

function updateClearButtonVisibility(btn: HTMLElement, value: string): void {
	btn.classList.toggle("visible", value.length > 0);
}

// === Filter Chips ===

function buildFilterChips(
	wrapper: HTMLElement,
	data: GraphData,
	onTechniqueClick: (positionId: string) => void,
): HTMLElement {
	const row = document.createElement("div");
	row.className = "mlist-filter-chips";

	// Gi/NoGi mode chips
	for (const mode of GI_NOGI_MODES) {
		const chip = document.createElement("button");
		chip.type = "button";
		chip.className = "mlist-chip";
		chip.textContent = mode.label;
		chip.dataset.giMode = mode.value;

		if (state.giNogiMode === mode.value) {
			chip.classList.add("active");
		}

		chip.addEventListener("click", () => {
			state = { ...state, giNogiMode: mode.value };
			updateGiChipsActive(row);
			rerenderSections(wrapper, data, onTechniqueClick);
		});

		row.appendChild(chip);
	}

	// Separator
	const separator = document.createElement("div");
	separator.className = "mlist-chip-separator";
	row.appendChild(separator);

	// Technique type chips
	for (const type of TECHNIQUE_TYPES) {
		const chip = document.createElement("button");
		chip.type = "button";
		chip.className = "mlist-chip";
		chip.textContent = capitalize(type);
		chip.dataset.techType = type;

		if (state.activeTypes.has(type)) {
			chip.classList.add("active");
		}

		chip.addEventListener("click", () => {
			const newTypes = new Set(state.activeTypes);
			if (newTypes.has(type)) {
				newTypes.delete(type);
			} else {
				newTypes.add(type);
			}
			state = { ...state, activeTypes: newTypes };
			updateTypeChipsActive(row);
			rerenderSections(wrapper, data, onTechniqueClick);
		});

		row.appendChild(chip);
	}

	return row;
}

function updateGiChipsActive(row: HTMLElement): void {
	const giChips = row.querySelectorAll<HTMLElement>("[data-gi-mode]");
	for (const chip of giChips) {
		chip.classList.toggle("active", chip.dataset.giMode === state.giNogiMode);
	}
}

function updateTypeChipsActive(row: HTMLElement): void {
	const typeChips = row.querySelectorAll<HTMLElement>("[data-tech-type]");
	for (const chip of typeChips) {
		const type = chip.dataset.techType as TechniqueType;
		chip.classList.toggle("active", state.activeTypes.has(type));
	}
}

// === Section Rendering ===

function rerenderSections(
	wrapper: HTMLElement,
	data: GraphData,
	onTechniqueClick: (positionId: string) => void,
): void {
	const listContainer = wrapper.querySelector(".mlist-sections");
	if (!listContainer) return;
	listContainer.innerHTML = "";
	renderSections(listContainer as HTMLElement, data, onTechniqueClick);
}

function renderSections(
	listContainer: HTMLElement,
	data: GraphData,
	onTechniqueClick: (positionId: string) => void,
): void {
	const techByPosition = buildFilteredTechMap(data);

	const categoryIndex = new Map(CATEGORY_ORDER.map((cat, i) => [cat, i]));
	const sortedPositions = [...data.positions].sort((a, b) => {
		const catA = categoryIndex.get(a.category) ?? CATEGORY_ORDER.length;
		const catB = categoryIndex.get(b.category) ?? CATEGORY_ORDER.length;
		if (catA !== catB) return catA - catB;
		return a.name.localeCompare(b.name);
	});

	let hasContent = false;

	for (const position of sortedPositions) {
		const techniques = techByPosition.get(position.id);
		if (!techniques || techniques.length === 0) continue;
		hasContent = true;
		listContainer.appendChild(buildSection(position, techniques, onTechniqueClick));
	}

	if (!hasContent) {
		const empty = document.createElement("div");
		empty.className = "mlist-empty-state";
		empty.textContent = "No techniques match the current filters.";
		listContainer.appendChild(empty);
	}
}

function buildFilteredTechMap(data: GraphData): ReadonlyMap<string, Technique[]> {
	const map = new Map<string, Technique[]>();

	for (const tech of data.techniques) {
		if (!matchesFilters(tech)) continue;
		if (state.searchQuery && !tech.name.toLowerCase().includes(state.searchQuery)) {
			continue;
		}

		const existing = map.get(tech.fromPosition);
		if (existing) {
			existing.push(tech);
		} else {
			map.set(tech.fromPosition, [tech]);
		}
	}

	return map;
}

function matchesFilters(tech: Technique): boolean {
	if (state.giNogiMode === "gi" && !tech.gi) return false;
	if (state.giNogiMode === "nogi" && !tech.noGi) return false;
	if (state.activeTypes.size > 0 && !state.activeTypes.has(tech.type)) return false;
	return true;
}

// === Section (Position Group) ===

function buildSection(
	position: Position,
	techniques: readonly Technique[],
	onTechniqueClick: (positionId: string) => void,
): HTMLElement {
	const section = document.createElement("div");
	section.className = "mlist-section";

	const header = buildSectionHeader(position, techniques.length);
	const techList = buildTechniqueList(techniques, position.id, onTechniqueClick);

	const isCollapsed = state.collapsedSections.has(position.id);
	if (isCollapsed) {
		header.classList.add("collapsed");
		techList.classList.add("collapsed");
	}

	header.addEventListener("click", () => {
		const newCollapsed = new Set(state.collapsedSections);
		const nowCollapsed = !newCollapsed.has(position.id);
		if (nowCollapsed) {
			newCollapsed.add(position.id);
		} else {
			newCollapsed.delete(position.id);
		}
		state = { ...state, collapsedSections: newCollapsed };

		header.classList.toggle("collapsed", nowCollapsed);
		techList.classList.toggle("collapsed", nowCollapsed);
	});

	section.appendChild(header);
	section.appendChild(techList);
	return section;
}

function buildSectionHeader(position: Position, count: number): HTMLElement {
	const header = document.createElement("div");
	header.className = "mlist-section-header";

	const categoryColor = CATEGORY_COLORS[position.category] ?? "#9ca3af";

	const dot = document.createElement("span");
	dot.className = "mlist-category-dot";
	dot.style.background = categoryColor;

	const name = document.createElement("span");
	name.className = "mlist-section-name";
	name.textContent = position.name;

	const countLabel = document.createElement("span");
	countLabel.className = "mlist-section-count";
	countLabel.textContent = `${count}`;

	const chevron = document.createElement("span");
	chevron.className = "mlist-section-chevron";
	chevron.textContent = "\u25BC";

	header.appendChild(dot);
	header.appendChild(name);
	header.appendChild(countLabel);
	header.appendChild(chevron);

	return header;
}

// === Technique List & Rows ===

function buildTechniqueList(
	techniques: readonly Technique[],
	positionId: string,
	onTechniqueClick: (positionId: string) => void,
): HTMLElement {
	const list = document.createElement("div");
	list.className = "mlist-section-techniques";

	for (const tech of techniques) {
		list.appendChild(buildTechniqueRow(tech, positionId, onTechniqueClick));
	}

	return list;
}

function buildTechniqueRow(
	tech: Technique,
	positionId: string,
	onTechniqueClick: (positionId: string) => void,
): HTMLElement {
	const row = document.createElement("div");
	row.className = "mlist-technique-row";

	// Name
	const nameEl = document.createElement("div");
	nameEl.className = "mlist-technique-name";
	nameEl.textContent = tech.name;

	// Meta row: type badge + difficulty + gi/nogi tags
	const meta = document.createElement("div");
	meta.className = "mlist-technique-meta";

	// Type badge
	const typeColor = TYPE_COLORS[tech.type] ?? "#9ca3af";
	const typeBadge = document.createElement("span");
	typeBadge.className = "mlist-type-badge";
	typeBadge.style.background = `${typeColor}20`;
	typeBadge.style.color = typeColor;
	typeBadge.style.border = `1px solid ${typeColor}40`;
	typeBadge.textContent = capitalize(tech.type);
	meta.appendChild(typeBadge);

	// Difficulty indicator
	if (tech.difficulty) {
		const diffColor = DIFFICULTY_COLORS[tech.difficulty] ?? "#9ca3af";

		const diffDot = document.createElement("span");
		diffDot.className = "mlist-difficulty-dot";
		diffDot.style.background = diffColor;
		meta.appendChild(diffDot);

		const diffText = document.createElement("span");
		diffText.className = "mlist-difficulty-text";
		diffText.style.color = diffColor;
		diffText.textContent = capitalize(tech.difficulty);
		meta.appendChild(diffText);
	}

	// Gi / No-Gi tags
	if (tech.gi) {
		const giTag = document.createElement("span");
		giTag.className = "mlist-gi-tag";
		giTag.textContent = "Gi";
		meta.appendChild(giTag);
	}
	if (tech.noGi) {
		const noGiTag = document.createElement("span");
		noGiTag.className = "mlist-gi-tag";
		noGiTag.textContent = "No-Gi";
		meta.appendChild(noGiTag);
	}

	row.appendChild(nameEl);
	row.appendChild(meta);

	// Famous for (if available)
	if (tech.famousFor) {
		const famous = document.createElement("div");
		famous.className = "mlist-famous-for";
		famous.textContent = tech.famousFor;
		row.appendChild(famous);
	}

	row.addEventListener("click", () => {
		onTechniqueClick(positionId);
	});

	return row;
}
