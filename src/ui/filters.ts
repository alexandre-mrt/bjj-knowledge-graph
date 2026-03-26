export interface ActiveFilters {
	gi: boolean;
	noGi: boolean;
	types: string[];
}

const DEFAULT_FILTERS: ActiveFilters = {
	gi: true,
	noGi: true,
	types: [],
};

let activeFilters: ActiveFilters = { ...DEFAULT_FILTERS };

export function initFilters(): void {
	console.log("Filters initialized");
	// TODO: Render filter UI in #filters container
}

export function getActiveFilters(): ActiveFilters {
	return { ...activeFilters };
}

export function resetFilters(): void {
	activeFilters = { ...DEFAULT_FILTERS };
}
