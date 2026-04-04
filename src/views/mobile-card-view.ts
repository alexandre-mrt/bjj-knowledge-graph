import type {
	ActiveFilters,
	GraphData,
	Position,
	PositionCategory,
	Technique,
	TechniqueType,
} from "../types";
import { CATEGORY_COLORS, DIFFICULTY_COLORS, TYPE_COLORS, capitalize, escapeHtml } from "../types";
import "./mobile-card-view.css";

// === Constants ===

const CATEGORY_ORDER: readonly PositionCategory[] = [
	"standing",
	"top",
	"bottom",
	"leg_lock",
	"transitional",
] as const;

const ALL_TAB_LABEL = "All";

const CATEGORY_LABELS: Readonly<Record<PositionCategory, string>> = {
	standing: "Standing",
	top: "Top",
	bottom: "Bottom",
	leg_lock: "Leg Lock",
	transitional: "Transitional",
};

const TECHNIQUE_TYPES: readonly TechniqueType[] = [
	"submission",
	"sweep",
	"escape",
	"pass",
	"takedown",
	"transition",
] as const;

const GI_MODES = ["gi", "both", "nogi"] as const;

const GI_MODE_LABELS: Readonly<Record<string, string>> = {
	gi: "Gi",
	both: "Both",
	nogi: "No-Gi",
};

const CHEVRON_SVG =
	'<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd"/></svg>';

// === Filter helpers ===

function isTechniqueVisible(technique: Technique, filters: ActiveFilters): boolean {
	if (filters.types.size > 0 && !filters.types.has(technique.type)) {
		return false;
	}
	if (filters.giNogiMode === "gi" && !technique.gi) return false;
	if (filters.giNogiMode === "nogi" && !technique.noGi) return false;
	return true;
}

function buildTechByPosition(
	techniques: readonly Technique[],
	filters: ActiveFilters,
): Map<string, Technique[]> {
	const result = new Map<string, Technique[]>();
	for (const technique of techniques) {
		if (!isTechniqueVisible(technique, filters)) continue;
		const existing = result.get(technique.fromPosition);
		if (existing) {
			existing.push(technique);
		} else {
			result.set(technique.fromPosition, [technique]);
		}
	}
	return result;
}

function countPositionsByCategory(
	positions: readonly Position[],
	techByPosition: ReadonlyMap<string, readonly Technique[]>,
): Map<PositionCategory | "all", number> {
	const counts = new Map<PositionCategory | "all", number>();
	let total = 0;
	for (const cat of CATEGORY_ORDER) {
		counts.set(cat, 0);
	}
	for (const pos of positions) {
		const techs = techByPosition.get(pos.id);
		if (techs && techs.length > 0) {
			counts.set(pos.category, (counts.get(pos.category) ?? 0) + 1);
			total++;
		}
	}
	counts.set("all", total);
	return counts;
}

// === Rendering helpers ===

function renderTypeBadge(type: TechniqueType): string {
	const color = TYPE_COLORS[type] ?? "#9ca3af";
	return `<span class="mcv-type-badge" style="background:${color}20;color:${color};border:1px solid ${color}40">${capitalize(type)}</span>`;
}

function renderDifficultyBadge(difficulty: string | undefined): string {
	if (!difficulty) return "";
	const color = DIFFICULTY_COLORS[difficulty] ?? "#9ca3af";
	return `<span class="mcv-diff-badge" style="border-color:${color};color:${color}">${capitalize(difficulty)}</span>`;
}

function renderDominanceText(dominance: string | undefined): string {
	if (!dominance) return "";
	return `<span class="mcv-card-dominance">${escapeHtml(capitalize(dominance))}</span>`;
}

function createTechniqueItem(
	technique: Technique,
	onPositionClick: (positionId: string) => void,
): HTMLElement {
	const item = document.createElement("div");
	item.className = "mcv-technique";

	item.innerHTML = `
		<span class="mcv-technique-name">${escapeHtml(technique.name)}</span>
		<span class="mcv-technique-badges">
			${renderTypeBadge(technique.type)}
			${renderDifficultyBadge(technique.difficulty)}
		</span>
	`;

	item.addEventListener("click", (e) => {
		e.stopPropagation();
		onPositionClick(technique.fromPosition);
	});

	return item;
}

function createPositionCard(
	position: Position,
	techniques: readonly Technique[],
	onPositionClick: (positionId: string) => void,
	onToggle: (cardEl: HTMLElement) => void,
): HTMLElement {
	const card = document.createElement("div");
	card.className = "mcv-card";
	card.dataset.positionId = position.id;

	const categoryColor = CATEGORY_COLORS[position.category] ?? "#9ca3af";

	// Header
	const header = document.createElement("div");
	header.className = "mcv-card-header";
	header.style.borderLeftColor = categoryColor;

	header.innerHTML = `
		<div class="mcv-card-body">
			<div class="mcv-card-name">${escapeHtml(position.name)}</div>
			<div class="mcv-card-meta">
				<span class="mcv-card-badge" style="background:${categoryColor}20;color:${categoryColor}">${techniques.length} technique${techniques.length !== 1 ? "s" : ""}</span>
				${renderDominanceText(position.dominance)}
			</div>
		</div>
		<div class="mcv-card-chevron">${CHEVRON_SVG}</div>
	`;

	header.addEventListener("click", () => {
		onToggle(card);
	});

	// Techniques wrapper (collapsed by default)
	const wrapper = document.createElement("div");
	wrapper.className = "mcv-techniques-wrapper";

	const techList = document.createElement("div");
	techList.className = "mcv-techniques";

	for (const technique of techniques) {
		techList.appendChild(createTechniqueItem(technique, onPositionClick));
	}

	wrapper.appendChild(techList);
	card.appendChild(header);
	card.appendChild(wrapper);

	return card;
}

// === Tab bar ===

function createTabBar(
	activeCategory: PositionCategory | "all",
	counts: ReadonlyMap<PositionCategory | "all", number>,
	onSelect: (category: PositionCategory | "all") => void,
): HTMLElement {
	const tabs = document.createElement("div");
	tabs.className = "mcv-tabs";

	// "All" tab
	const allTab = createTab(
		ALL_TAB_LABEL,
		counts.get("all") ?? 0,
		activeCategory === "all",
		"#e0e0e0",
		() => onSelect("all"),
	);
	tabs.appendChild(allTab);

	// Category tabs
	for (const cat of CATEGORY_ORDER) {
		const color = CATEGORY_COLORS[cat];
		const label = CATEGORY_LABELS[cat];
		const count = counts.get(cat) ?? 0;
		const isActive = activeCategory === cat;
		const tab = createTab(label, count, isActive, color, () => onSelect(cat));
		tabs.appendChild(tab);
	}

	return tabs;
}

function createTab(
	label: string,
	count: number,
	isActive: boolean,
	color: string,
	onClick: () => void,
): HTMLElement {
	const btn = document.createElement("button");
	btn.className = `mcv-tab${isActive ? " mcv-tab--active" : ""}`;
	btn.type = "button";

	if (isActive) {
		btn.style.borderBottomColor = color;
		btn.style.color = color;
	}

	btn.innerHTML = `${escapeHtml(label)}<span class="mcv-tab-count">${count}</span>`;
	btn.addEventListener("click", onClick);

	return btn;
}

// === Filter chips ===

function createFilterChips(
	filters: ActiveFilters,
	onGiChange: (mode: "gi" | "nogi" | "both") => void,
	onTypeToggle: (type: TechniqueType) => void,
): HTMLElement {
	const chips = document.createElement("div");
	chips.className = "mcv-chips";

	// Gi/NoGi toggle chips
	for (const mode of GI_MODES) {
		const chip = document.createElement("button");
		chip.className = "mcv-chip";
		chip.type = "button";
		const isActive = filters.giNogiMode === mode;

		if (isActive) {
			chip.classList.add("mcv-chip--active");
			chip.style.background = "var(--primary)";
			chip.style.borderColor = "var(--accent)";
			chip.style.color = "var(--text)";
		}

		chip.textContent = GI_MODE_LABELS[mode] ?? mode;
		chip.addEventListener("click", () => onGiChange(mode));
		chips.appendChild(chip);
	}

	// Separator
	const sep = document.createElement("div");
	sep.className = "mcv-chip-separator";
	chips.appendChild(sep);

	// Technique type chips
	for (const type of TECHNIQUE_TYPES) {
		const chip = document.createElement("button");
		chip.className = "mcv-chip";
		chip.type = "button";
		const typeColor = TYPE_COLORS[type] ?? "#9ca3af";
		const isActive = filters.types.has(type);

		if (isActive) {
			chip.classList.add("mcv-chip--active");
			chip.style.background = `${typeColor}20`;
			chip.style.borderColor = typeColor;
			chip.style.color = typeColor;
		}

		chip.textContent = capitalize(type);
		chip.addEventListener("click", () => onTypeToggle(type));
		chips.appendChild(chip);
	}

	return chips;
}

// === Main render ===

export function renderMobileCardView(
	container: HTMLElement,
	data: GraphData,
	filters: ActiveFilters,
	onPositionClick: (positionId: string) => void,
): void {
	container.innerHTML = "";

	// Local mutable filter state (cloned from incoming filters)
	let localFilters: ActiveFilters = {
		giNogiMode: filters.giNogiMode,
		types: new Set(filters.types),
	};
	let activeCategory: PositionCategory | "all" = "all";
	let expandedPositionId: string | null = null;

	function rerender(): void {
		container.innerHTML = "";
		const mcv = buildView(
			data,
			localFilters,
			activeCategory,
			expandedPositionId,
			onPositionClick,
			(cat) => {
				activeCategory = cat;
				expandedPositionId = null;
				rerender();
			},
			(mode) => {
				localFilters = { ...localFilters, giNogiMode: mode };
				expandedPositionId = null;
				rerender();
			},
			(type) => {
				const newTypes = new Set(localFilters.types);
				if (newTypes.has(type)) {
					newTypes.delete(type);
				} else {
					newTypes.add(type);
				}
				localFilters = { ...localFilters, types: newTypes };
				expandedPositionId = null;
				rerender();
			},
			(posId) => {
				expandedPositionId = expandedPositionId === posId ? null : posId;
				rerender();
			},
		);
		container.appendChild(mcv);
	}

	rerender();
}

function buildView(
	data: GraphData,
	filters: ActiveFilters,
	activeCategory: PositionCategory | "all",
	expandedPositionId: string | null,
	onPositionClick: (positionId: string) => void,
	onTabSelect: (category: PositionCategory | "all") => void,
	onGiChange: (mode: "gi" | "nogi" | "both") => void,
	onTypeToggle: (type: TechniqueType) => void,
	onCardToggle: (positionId: string) => void,
): HTMLElement {
	const root = document.createElement("div");
	root.className = "mcv-container";

	const techByPosition = buildTechByPosition(data.techniques, filters);
	const counts = countPositionsByCategory(data.positions, techByPosition);

	// Tabs
	root.appendChild(createTabBar(activeCategory, counts, onTabSelect));

	// Filter chips
	root.appendChild(createFilterChips(filters, onGiChange, onTypeToggle));

	// Position cards list
	const list = document.createElement("div");
	list.className = "mcv-list";

	const categoryIndex = new Map(CATEGORY_ORDER.map((cat, i) => [cat, i]));
	const sortedPositions = [...data.positions].sort((a, b) => {
		const catA = categoryIndex.get(a.category) ?? CATEGORY_ORDER.length;
		const catB = categoryIndex.get(b.category) ?? CATEGORY_ORDER.length;
		if (catA !== catB) return catA - catB;
		return a.name.localeCompare(b.name);
	});

	let hasCards = false;

	for (const position of sortedPositions) {
		// Category filter
		if (activeCategory !== "all" && position.category !== activeCategory) continue;

		const techniques = techByPosition.get(position.id);
		if (!techniques || techniques.length === 0) continue;

		hasCards = true;

		const card = createPositionCard(position, techniques, onPositionClick, (cardEl) => {
			onCardToggle(position.id);
		});

		if (expandedPositionId === position.id) {
			card.classList.add("mcv-card--expanded");
		}

		list.appendChild(card);
	}

	if (!hasCards) {
		const empty = document.createElement("div");
		empty.className = "mcv-empty";
		empty.textContent = "No techniques match the current filters.";
		list.appendChild(empty);
	}

	root.appendChild(list);

	return root;
}
