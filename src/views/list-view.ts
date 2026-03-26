import type { ActiveFilters, GraphData, Technique, TechniqueType } from "../types";
import { TYPE_COLORS, capitalize, escapeHtml } from "../types";

// === Types ===

type SortColumn = "name" | "position" | "type" | "difficulty" | "giNogi" | "famousFor";
type SortDirection = "asc" | "desc";

interface SortState {
	readonly column: SortColumn;
	readonly direction: SortDirection;
}

interface ColumnDef {
	readonly key: SortColumn;
	readonly label: string;
}

// === Constants ===

const COLUMNS: readonly ColumnDef[] = [
	{ key: "name", label: "Technique Name" },
	{ key: "position", label: "Position" },
	{ key: "type", label: "Type" },
	{ key: "difficulty", label: "Difficulty" },
	{ key: "giNogi", label: "Gi / NoGi" },
	{ key: "famousFor", label: "Famous For" },
] as const;

const DIFFICULTY_ORDER: Record<string, number> = {
	beginner: 0,
	intermediate: 1,
	advanced: 2,
};

// === State ===

let currentSort: SortState = { column: "name", direction: "asc" };

// === Public API ===

export function renderListView(
	container: HTMLElement,
	data: GraphData,
	filters: ActiveFilters,
	onTechniqueClick: (positionId: string) => void,
): void {
	const positionMap = buildPositionMap(data);
	const filtered = filterTechniques(data.techniques, filters);
	const sorted = sortTechniques(filtered, positionMap);

	const wrapper = document.createElement("div");
	wrapper.className = "list-view";

	const table = document.createElement("table");
	const thead = buildTableHead();
	const tbody = buildTableBody(sorted, positionMap);

	table.appendChild(thead);
	table.appendChild(tbody);
	wrapper.appendChild(table);
	container.appendChild(wrapper);

	attachSortHandlers(thead, () => {
		const reSorted = sortTechniques(filtered, positionMap);
		const newTbody = buildTableBody(reSorted, positionMap);
		table.replaceChild(newTbody, table.querySelector("tbody") as HTMLElement);
		updateSortIndicators(thead);
		attachRowHandlers(newTbody, reSorted, onTechniqueClick);
	});

	attachRowHandlers(tbody, sorted, onTechniqueClick);
}

// === Filtering ===

function filterTechniques(
	techniques: readonly Technique[],
	filters: ActiveFilters,
): readonly Technique[] {
	return techniques.filter((tech) => {
		if (!matchesGiNogi(tech, filters.giNogiMode)) return false;
		if (filters.types.size > 0 && !filters.types.has(tech.type)) return false;
		return true;
	});
}

function matchesGiNogi(tech: Technique, mode: ActiveFilters["giNogiMode"]): boolean {
	switch (mode) {
		case "gi":
			return tech.gi;
		case "nogi":
			return tech.noGi;
		default:
			return true;
	}
}

// === Sorting ===

function sortTechniques(
	techniques: readonly Technique[],
	positionMap: ReadonlyMap<string, string>,
): readonly Technique[] {
	const { column, direction } = currentSort;
	const multiplier = direction === "asc" ? 1 : -1;

	return [...techniques].sort((a, b) => {
		const valA = getSortValue(a, column, positionMap);
		const valB = getSortValue(b, column, positionMap);
		return valA.localeCompare(valB) * multiplier;
	});
}

function getSortValue(
	tech: Technique,
	column: SortColumn,
	positionMap: ReadonlyMap<string, string>,
): string {
	switch (column) {
		case "name":
			return tech.name.toLowerCase();
		case "position":
			return (positionMap.get(tech.fromPosition) ?? "").toLowerCase();
		case "type":
			return tech.type;
		case "difficulty": {
			const order = DIFFICULTY_ORDER[tech.difficulty ?? ""] ?? 99;
			return String(order);
		}
		case "giNogi":
			return tech.gi && tech.noGi ? "both" : tech.gi ? "gi" : "nogi";
		case "famousFor":
			return (tech.famousFor ?? "").toLowerCase();
	}
}

// === DOM builders ===

function buildTableHead(): HTMLTableSectionElement {
	const thead = document.createElement("thead");
	const tr = document.createElement("tr");

	for (const col of COLUMNS) {
		const th = document.createElement("th");
		th.dataset.sortColumn = col.key;

		const label = document.createTextNode(col.label);
		th.appendChild(label);

		const indicator = document.createElement("span");
		indicator.className = "sort-indicator";
		if (currentSort.column === col.key) {
			indicator.textContent = currentSort.direction === "asc" ? " \u25B2" : " \u25BC";
		}
		th.appendChild(indicator);

		tr.appendChild(th);
	}

	thead.appendChild(tr);
	return thead;
}

function buildTableBody(
	techniques: readonly Technique[],
	positionMap: ReadonlyMap<string, string>,
): HTMLTableSectionElement {
	const tbody = document.createElement("tbody");

	for (const tech of techniques) {
		const tr = document.createElement("tr");
		tr.dataset.positionId = tech.fromPosition;

		const typeColor = TYPE_COLORS[tech.type] ?? "#9ca3af";
		tr.style.borderLeft = `3px solid ${typeColor}`;

		const giLabel = tech.gi && tech.noGi ? "Both" : tech.gi ? "Gi" : "No-Gi";

		const cells = [
			escapeHtml(tech.name),
			escapeHtml(positionMap.get(tech.fromPosition) ?? "Unknown"),
			`<span style="color:${typeColor}">${escapeHtml(capitalize(tech.type))}</span>`,
			tech.difficulty ? escapeHtml(capitalize(tech.difficulty)) : "-",
			escapeHtml(giLabel),
			tech.famousFor ? escapeHtml(tech.famousFor) : "-",
		];

		for (const cellHtml of cells) {
			const td = document.createElement("td");
			td.innerHTML = cellHtml;
			tr.appendChild(td);
		}

		tbody.appendChild(tr);
	}

	return tbody;
}

// === Event handlers ===

function attachSortHandlers(thead: HTMLTableSectionElement, onSort: () => void): void {
	const headers = thead.querySelectorAll<HTMLElement>("th[data-sort-column]");
	for (const th of headers) {
		th.addEventListener("click", () => {
			const column = th.dataset.sortColumn as SortColumn;
			if (currentSort.column === column) {
				currentSort = {
					column,
					direction: currentSort.direction === "asc" ? "desc" : "asc",
				};
			} else {
				currentSort = { column, direction: "asc" };
			}
			onSort();
		});
	}
}

function attachRowHandlers(
	tbody: HTMLTableSectionElement,
	techniques: readonly Technique[],
	onTechniqueClick: (positionId: string) => void,
): void {
	const rows = tbody.querySelectorAll<HTMLTableRowElement>("tr[data-position-id]");
	for (const row of rows) {
		row.addEventListener("click", () => {
			const positionId = row.dataset.positionId;
			if (positionId) {
				onTechniqueClick(positionId);
			}
		});
	}
}

function updateSortIndicators(thead: HTMLTableSectionElement): void {
	const headers = thead.querySelectorAll<HTMLElement>("th[data-sort-column]");
	for (const th of headers) {
		const indicator = th.querySelector(".sort-indicator");
		if (!indicator) continue;

		if (th.dataset.sortColumn === currentSort.column) {
			indicator.textContent = currentSort.direction === "asc" ? " \u25B2" : " \u25BC";
		} else {
			indicator.textContent = "";
		}
	}
}

// === Helpers ===

function buildPositionMap(data: GraphData): ReadonlyMap<string, string> {
	const map = new Map<string, string>();
	for (const pos of data.positions) {
		map.set(pos.id, pos.name);
	}
	return map;
}
