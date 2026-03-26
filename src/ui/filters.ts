import type { ActiveFilters, GiNogiMode, OnFilterChange, TechniqueType } from "../types";

const TECHNIQUE_TYPES: TechniqueType[] = [
	"submission",
	"sweep",
	"escape",
	"pass",
	"takedown",
	"transition",
];

const GI_NOGI_MODES: Array<{ value: GiNogiMode; label: string }> = [
	{ value: "gi", label: "Gi" },
	{ value: "both", label: "Both" },
	{ value: "nogi", label: "No-Gi" },
];

let activeFilters: ActiveFilters = {
	giNogiMode: "both",
	types: new Set<TechniqueType>(),
};

let onChange: OnFilterChange | null = null;

export function initFilters(filterChangeHandler: OnFilterChange): void {
	onChange = filterChangeHandler;

	const container = document.getElementById("filters");
	if (!container) return;

	container.innerHTML = buildFiltersHTML();
	attachFilterHandlers(container);
}

export function getActiveFilters(): ActiveFilters {
	return { ...activeFilters, types: new Set(activeFilters.types) };
}

export function resetFilters(): void {
	activeFilters = {
		giNogiMode: "both",
		types: new Set<TechniqueType>(),
	};
	emitChange();
}

function buildFiltersHTML(): string {
	// Gi/NoGi toggle
	let html = '<div class="filter-group gi-nogi-toggle">';
	for (const mode of GI_NOGI_MODES) {
		const active = mode.value === activeFilters.giNogiMode ? "active" : "";
		html += `<button class="filter-toggle-btn ${active}" data-gi-mode="${mode.value}">${mode.label}</button>`;
	}
	html += "</div>";

	// Type checkboxes
	html += '<div class="filter-group type-filters">';
	for (const type of TECHNIQUE_TYPES) {
		const checked = activeFilters.types.size === 0 || activeFilters.types.has(type);
		html += `
			<label class="type-filter-label">
				<input type="checkbox" data-type-filter="${type}" ${checked ? "checked" : ""} />
				<span class="type-filter-name">${capitalize(type)}</span>
			</label>
		`;
	}
	html += "</div>";

	return html;
}

function attachFilterHandlers(container: HTMLElement): void {
	// Gi/NoGi buttons
	const giButtons = container.querySelectorAll<HTMLElement>("[data-gi-mode]");
	for (const btn of giButtons) {
		btn.addEventListener("click", () => {
			const mode = btn.dataset.giMode as GiNogiMode;
			activeFilters = { ...activeFilters, giNogiMode: mode };

			// Update active state
			for (const b of giButtons) {
				b.classList.toggle("active", b.dataset.giMode === mode);
			}

			emitChange();
		});
	}

	// Type checkboxes
	const typeCheckboxes = container.querySelectorAll<HTMLInputElement>("[data-type-filter]");
	for (const cb of typeCheckboxes) {
		cb.addEventListener("change", () => {
			const checkedTypes = new Set<TechniqueType>();
			let allChecked = true;

			for (const c of typeCheckboxes) {
				if (c.checked) {
					checkedTypes.add(c.dataset.typeFilter as TechniqueType);
				} else {
					allChecked = false;
				}
			}

			// If all checked, use empty set (means "show all")
			activeFilters = {
				...activeFilters,
				types: allChecked ? new Set<TechniqueType>() : checkedTypes,
			};
			emitChange();
		});
	}
}

function emitChange(): void {
	if (onChange) {
		onChange(getActiveFilters());
	}
}

function capitalize(s: string): string {
	return s.charAt(0).toUpperCase() + s.slice(1);
}
