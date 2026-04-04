import type {
	ActiveFilters,
	GraphData,
	Position,
	PositionCategory,
	Technique,
	TechniqueType,
} from "../types";
import { CATEGORY_COLORS, DIFFICULTY_COLORS, TYPE_COLORS, capitalize, escapeHtml } from "../types";

// === Constants ===

export const CATEGORY_ORDER: readonly PositionCategory[] = [
	"standing",
	"top",
	"bottom",
	"leg_lock",
	"transitional",
] as const;

/** All tab options: null means "All categories" */
export type CategoryTab = PositionCategory | null;

// === Filter helpers ===

function isTechniqueVisible(technique: Technique, filters: ActiveFilters): boolean {
	if (filters.types.size > 0 && !filters.types.has(technique.type)) {
		return false;
	}
	if (filters.giNogiMode === "gi" && !technique.gi) return false;
	if (filters.giNogiMode === "nogi" && !technique.noGi) return false;
	return true;
}

// === Rendering helpers ===

function renderTypeBadge(type: TechniqueType): string {
	const color = TYPE_COLORS[type] ?? "#9ca3af";
	return `<span class="card-type-badge" style="background: ${color}20; color: ${color}; border: 1px solid ${color}40">${capitalize(type)}</span>`;
}

function renderDifficultyBadge(difficulty: string | undefined): string {
	if (!difficulty) return "";
	const color = DIFFICULTY_COLORS[difficulty] ?? "#9ca3af";
	return `<span class="card-diff-badge" style="border-color: ${color}; color: ${color}">${capitalize(difficulty)}</span>`;
}

function renderGiNogiTags(technique: Technique): string {
	const tags: string[] = [];
	if (technique.gi) tags.push('<span class="card-gi-tag">Gi</span>');
	if (technique.noGi) tags.push('<span class="card-gi-tag">No-Gi</span>');
	return tags.join("");
}

function renderFamousFor(famousFor: string | undefined): string {
	if (!famousFor) return "";
	return `<span class="card-famous-tag">${escapeHtml(famousFor)}</span>`;
}

function renderTechniqueCard(
	technique: Technique,
	positionId: string,
	onPositionClick: (positionId: string) => void,
): HTMLElement {
	const card = document.createElement("div");
	card.className = "technique-card-item";
	card.dataset.techniqueId = technique.id;

	card.innerHTML = `
		<div class="card-tech-name">${escapeHtml(technique.name)}</div>
		<div class="card-tech-badges">
			${renderTypeBadge(technique.type)}
			${renderDifficultyBadge(technique.difficulty)}
		</div>
		<div class="card-tech-tags">
			${renderGiNogiTags(technique)}
			${renderFamousFor(technique.famousFor)}
		</div>
	`;

	card.addEventListener("click", () => {
		onPositionClick(positionId);
	});

	return card;
}

function renderPositionGroup(
	position: Position,
	techniques: readonly Technique[],
	onPositionClick: (positionId: string) => void,
): HTMLElement {
	const group = document.createElement("div");
	group.className = "card-position-group";

	const categoryColor = CATEGORY_COLORS[position.category] ?? "#9ca3af";

	const header = document.createElement("div");
	header.className = "card-position-header";
	header.innerHTML = `
		<span class="card-position-name">${escapeHtml(position.name)}</span>
		<span class="category-badge" style="background: ${categoryColor}20; color: ${categoryColor}; border: 1px solid ${categoryColor}40">${capitalize(position.category.replace(/_/g, " "))}</span>
		<span class="card-tech-count">${techniques.length} technique${techniques.length !== 1 ? "s" : ""}</span>
	`;

	const grid = document.createElement("div");
	grid.className = "card-grid";

	for (const technique of techniques) {
		grid.appendChild(renderTechniqueCard(technique, position.id, onPositionClick));
	}

	group.appendChild(header);
	group.appendChild(grid);

	return group;
}

// === Category tab bar ===

function renderCategoryTabs(
	activeCategory: CategoryTab,
	onTabClick: (category: CategoryTab) => void,
): HTMLElement {
	const tabBar = document.createElement("div");
	tabBar.className = "card-category-tabs";

	const allTab = createTab("All", activeCategory === null, () => onTabClick(null));
	tabBar.appendChild(allTab);

	for (const cat of CATEGORY_ORDER) {
		const color = CATEGORY_COLORS[cat] ?? "#9ca3af";
		const label = capitalize(cat.replace(/_/g, " "));
		const isActive = activeCategory === cat;
		const tab = createTab(label, isActive, () => onTabClick(cat));
		if (isActive) {
			tab.style.borderBottomColor = color;
		}
		tab.dataset.category = cat;
		tabBar.appendChild(tab);
	}

	return tabBar;
}

function createTab(label: string, isActive: boolean, onClick: () => void): HTMLElement {
	const tab = document.createElement("button");
	tab.className = `card-category-tab${isActive ? " active" : ""}`;
	tab.textContent = label;
	tab.type = "button";
	tab.addEventListener("click", onClick);
	return tab;
}

// === Main render function ===

export interface CardViewOptions {
	readonly activeCategory?: CategoryTab;
	readonly onCategoryChange?: (category: CategoryTab) => void;
}

export function renderCardView(
	container: HTMLElement,
	data: GraphData,
	filters: ActiveFilters,
	onPositionClick: (positionId: string) => void,
	options?: CardViewOptions,
): void {
	container.innerHTML = "";

	const activeCategory = options?.activeCategory ?? null;

	// Render category tabs if a callback is provided
	if (options?.onCategoryChange) {
		container.appendChild(renderCategoryTabs(activeCategory, options.onCategoryChange));
	}

	const wrapper = document.createElement("div");
	wrapper.className = "card-view";

	// Build position-to-techniques map
	const techByPosition = new Map<string, Technique[]>();
	for (const technique of data.techniques) {
		if (!isTechniqueVisible(technique, filters)) continue;
		const existing = techByPosition.get(technique.fromPosition);
		if (existing) {
			existing.push(technique);
		} else {
			techByPosition.set(technique.fromPosition, [technique]);
		}
	}

	// Sort positions by category order, then by name within category
	const categoryIndex = new Map(CATEGORY_ORDER.map((cat, i) => [cat, i]));
	const sortedPositions = [...data.positions].sort((a, b) => {
		const catA = categoryIndex.get(a.category) ?? CATEGORY_ORDER.length;
		const catB = categoryIndex.get(b.category) ?? CATEGORY_ORDER.length;
		if (catA !== catB) return catA - catB;
		return a.name.localeCompare(b.name);
	});

	// Render each position group, filtered by active category
	for (const position of sortedPositions) {
		if (activeCategory !== null && position.category !== activeCategory) continue;

		const techniques = techByPosition.get(position.id);
		if (!techniques || techniques.length === 0) continue;
		wrapper.appendChild(renderPositionGroup(position, techniques, onPositionClick));
	}

	// Show empty state if nothing matches
	if (wrapper.children.length === 0) {
		const empty = document.createElement("div");
		empty.className = "card-empty-state";
		empty.textContent = "No techniques match the current filters.";
		wrapper.appendChild(empty);
	}

	container.appendChild(wrapper);
}
