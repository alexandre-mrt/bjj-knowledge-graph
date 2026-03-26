import type {
	ActiveFilters,
	GraphData,
	Position,
	PositionCategory,
	Technique,
	TechniqueType,
} from "../types";
import { CATEGORY_COLORS, TYPE_COLORS, capitalize, escapeHtml } from "../types";

// === Constants ===

const CATEGORY_ORDER: PositionCategory[] = [
	"standing",
	"top",
	"bottom",
	"leg_lock",
	"transitional",
];

const TYPE_ORDER: TechniqueType[] = [
	"submission",
	"sweep",
	"escape",
	"pass",
	"takedown",
	"transition",
];

const CATEGORY_LABELS: Record<PositionCategory, string> = {
	standing: "Standing",
	top: "Top",
	bottom: "Bottom",
	leg_lock: "Leg Lock",
	transitional: "Transitional",
};

const ARROW_COLLAPSED = "\u25B8";
const ARROW_EXPANDED = "\u25BE";

const DIFFICULTY_COLORS: Record<string, string> = {
	beginner: "#22c55e",
	intermediate: "#eab308",
	advanced: "#ef4444",
};

// === Filter helpers ===

function isPositionVisible(position: Position, filters: ActiveFilters): boolean {
	if (filters.giNogiMode === "gi") return position.gi;
	if (filters.giNogiMode === "nogi") return position.noGi;
	return true;
}

function isTechniqueVisible(technique: Technique, filters: ActiveFilters): boolean {
	if (filters.giNogiMode === "gi" && !technique.gi) return false;
	if (filters.giNogiMode === "nogi" && !technique.noGi) return false;
	if (filters.types.size > 0 && !filters.types.has(technique.type)) return false;
	return true;
}

// === Data grouping ===

interface CategoryGroup {
	readonly category: PositionCategory;
	readonly positions: ReadonlyArray<PositionGroup>;
}

interface PositionGroup {
	readonly position: Position;
	readonly typeGroups: ReadonlyArray<TypeGroup>;
	readonly totalTechniques: number;
}

interface TypeGroup {
	readonly type: TechniqueType;
	readonly techniques: ReadonlyArray<Technique>;
}

function buildTreeData(data: GraphData, filters: ActiveFilters): ReadonlyArray<CategoryGroup> {
	const positionsByCategory = new Map<PositionCategory, Position[]>();

	for (const pos of data.positions) {
		if (!isPositionVisible(pos, filters)) continue;
		const existing = positionsByCategory.get(pos.category) ?? [];
		existing.push(pos);
		positionsByCategory.set(pos.category, existing);
	}

	const techniquesByPosition = new Map<string, Technique[]>();
	for (const tech of data.techniques) {
		if (!isTechniqueVisible(tech, filters)) continue;
		const existing = techniquesByPosition.get(tech.fromPosition) ?? [];
		existing.push(tech);
		techniquesByPosition.set(tech.fromPosition, existing);
	}

	const categories: CategoryGroup[] = [];

	for (const category of CATEGORY_ORDER) {
		const positions = positionsByCategory.get(category) ?? [];
		const positionGroups: PositionGroup[] = [];

		for (const position of positions) {
			const techniques = techniquesByPosition.get(position.id) ?? [];
			if (techniques.length === 0 && filters.types.size > 0) continue;

			const typeMap = new Map<TechniqueType, Technique[]>();
			for (const tech of techniques) {
				const existing = typeMap.get(tech.type) ?? [];
				existing.push(tech);
				typeMap.set(tech.type, existing);
			}

			const typeGroups: TypeGroup[] = [];
			for (const type of TYPE_ORDER) {
				const techs = typeMap.get(type);
				if (!techs || techs.length === 0) continue;
				typeGroups.push({ type, techniques: techs });
			}

			positionGroups.push({
				position,
				typeGroups,
				totalTechniques: techniques.length,
			});
		}

		categories.push({ category, positions: positionGroups });
	}

	return categories;
}

// === Pluralization (matches sidebar pattern) ===

function pluralizeType(type: string): string {
	const irregulars: Record<string, string> = { pass: "Passes", escape: "Escapes" };
	return irregulars[type] ?? `${capitalize(type)}s`;
}

// === DOM builders ===

function createToggle(expanded: boolean): HTMLSpanElement {
	const toggle = document.createElement("span");
	toggle.className = "tree-toggle";
	toggle.textContent = expanded ? ARROW_EXPANDED : ARROW_COLLAPSED;
	return toggle;
}

function createCountBadge(count: number): HTMLSpanElement {
	const badge = document.createElement("span");
	badge.className = "tree-count";
	badge.textContent = `(${count})`;
	return badge;
}

function buildTechniqueLeaf(
	technique: Technique,
	onPositionClick: (positionId: string) => void,
): HTMLDivElement {
	const leaf = document.createElement("div");
	leaf.className = "tree-technique";

	const name = document.createElement("span");
	name.className = "tree-technique-name";
	name.textContent = technique.name;
	leaf.appendChild(name);

	if (technique.difficulty) {
		const diffBadge = document.createElement("span");
		diffBadge.className = "tree-diff-badge";
		const color = DIFFICULTY_COLORS[technique.difficulty] ?? "#8892b0";
		diffBadge.style.borderColor = color;
		diffBadge.style.color = color;
		diffBadge.textContent = capitalize(technique.difficulty);
		leaf.appendChild(diffBadge);
	}

	const giTag = document.createElement("span");
	giTag.className = "tree-gi-tag";
	giTag.textContent = technique.gi && technique.noGi ? "Both" : technique.gi ? "Gi" : "No-Gi";
	leaf.appendChild(giTag);

	leaf.addEventListener("click", (e) => {
		e.stopPropagation();
		onPositionClick(technique.fromPosition);
	});

	return leaf;
}

function buildTypeGroupNode(
	typeGroup: TypeGroup,
	onPositionClick: (positionId: string) => void,
): HTMLDivElement {
	const container = document.createElement("div");
	container.className = "tree-type-group";

	const header = document.createElement("div");
	header.className = "tree-type-group-header";

	const toggle = createToggle(false);
	header.appendChild(toggle);

	const label = document.createElement("span");
	label.className = "tree-type-group-label";
	const color = TYPE_COLORS[typeGroup.type] ?? "#8892b0";
	label.style.color = color;
	label.textContent = pluralizeType(typeGroup.type);
	header.appendChild(label);

	header.appendChild(createCountBadge(typeGroup.techniques.length));
	container.appendChild(header);

	const children = document.createElement("div");
	children.className = "tree-children hidden";

	for (const tech of typeGroup.techniques) {
		children.appendChild(buildTechniqueLeaf(tech, onPositionClick));
	}

	container.appendChild(children);

	header.addEventListener("click", (e) => {
		e.stopPropagation();
		const isHidden = children.classList.contains("hidden");
		children.classList.toggle("hidden");
		toggle.textContent = isHidden ? ARROW_EXPANDED : ARROW_COLLAPSED;
	});

	return container;
}

function buildPositionNode(
	posGroup: PositionGroup,
	onPositionClick: (positionId: string) => void,
): HTMLDivElement {
	const container = document.createElement("div");
	container.className = "tree-position";

	const header = document.createElement("div");
	header.className = "tree-position-header";

	const toggle = createToggle(false);
	header.appendChild(toggle);

	const nameLink = document.createElement("span");
	nameLink.className = "tree-position-name";
	nameLink.textContent = posGroup.position.name;
	header.appendChild(nameLink);

	header.appendChild(createCountBadge(posGroup.totalTechniques));
	container.appendChild(header);

	const children = document.createElement("div");
	children.className = "tree-children hidden";

	for (const tg of posGroup.typeGroups) {
		children.appendChild(buildTypeGroupNode(tg, onPositionClick));
	}

	container.appendChild(children);

	header.addEventListener("click", (e) => {
		e.stopPropagation();
		const isHidden = children.classList.contains("hidden");
		children.classList.toggle("hidden");
		toggle.textContent = isHidden ? ARROW_EXPANDED : ARROW_COLLAPSED;
	});

	// Clicking position name opens sidebar
	nameLink.addEventListener("click", (e) => {
		e.stopPropagation();
		onPositionClick(posGroup.position.id);
	});

	return container;
}

function buildCategoryNode(
	catGroup: CategoryGroup,
	onPositionClick: (positionId: string) => void,
): HTMLDivElement {
	const container = document.createElement("div");
	container.className = "tree-category";

	const header = document.createElement("div");
	header.className = "tree-category-header";

	const toggle = createToggle(false);
	header.appendChild(toggle);

	const label = document.createElement("span");
	label.className = "tree-category-label";
	const color = CATEGORY_COLORS[catGroup.category];
	label.style.color = color;
	label.textContent = CATEGORY_LABELS[catGroup.category];
	header.appendChild(label);

	header.appendChild(createCountBadge(catGroup.positions.length));
	container.appendChild(header);

	const children = document.createElement("div");
	children.className = "tree-children hidden";

	for (const posGroup of catGroup.positions) {
		children.appendChild(buildPositionNode(posGroup, onPositionClick));
	}

	container.appendChild(children);

	header.addEventListener("click", (e) => {
		e.stopPropagation();
		const isHidden = children.classList.contains("hidden");
		children.classList.toggle("hidden");
		toggle.textContent = isHidden ? ARROW_EXPANDED : ARROW_COLLAPSED;
	});

	return container;
}

// === Public API ===

export function renderTreeView(
	container: HTMLElement,
	data: GraphData,
	filters: ActiveFilters,
	onPositionClick: (positionId: string) => void,
): void {
	container.innerHTML = "";

	const wrapper = document.createElement("div");
	wrapper.className = "tree-view";

	const treeData = buildTreeData(data, filters);

	for (const catGroup of treeData) {
		wrapper.appendChild(buildCategoryNode(catGroup, onPositionClick));
	}

	container.appendChild(wrapper);
}
