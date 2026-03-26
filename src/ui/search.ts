import type { GraphData, OnSearchSelect } from "../types";
import { escapeHtml } from "../types";

interface SearchResult {
	id: string;
	name: string;
	kind: "position" | "technique";
	extra?: string;
}

let allResults: SearchResult[] = [];
let filteredResults: SearchResult[] = [];
let selectedIndex = -1;
let onSelect: OnSearchSelect | null = null;

export function initSearch(data: GraphData, selectHandler: OnSearchSelect): void {
	onSelect = selectHandler;

	// Build search index
	allResults = [
		...data.positions.map((p) => ({
			id: p.id,
			name: p.name,
			kind: "position" as const,
		})),
		...data.techniques.map((t) => ({
			id: t.id,
			name: t.name,
			kind: "technique" as const,
			extra: t.famousFor,
		})),
	];

	const input = document.getElementById("search-input") as HTMLInputElement | null;
	const dropdown = document.getElementById("search-dropdown");
	const clearBtn = document.getElementById("search-clear");
	if (!input || !dropdown || !clearBtn) return;

	input.addEventListener("input", () => {
		const query = input.value.toLowerCase().trim();
		if (query.length < 2) {
			hideDropdown(dropdown);
			return;
		}

		filteredResults = allResults.filter(
			(r) => r.name.toLowerCase().includes(query) || r.extra?.toLowerCase().includes(query),
		);

		selectedIndex = -1;
		renderDropdown(dropdown, filteredResults);
	});

	input.addEventListener("keydown", (e) => {
		if (filteredResults.length === 0) return;

		if (e.key === "ArrowDown") {
			e.preventDefault();
			selectedIndex = Math.min(selectedIndex + 1, filteredResults.length - 1);
			updateSelection(dropdown);
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			selectedIndex = Math.max(selectedIndex - 1, 0);
			updateSelection(dropdown);
		} else if (e.key === "Enter" && selectedIndex >= 0) {
			e.preventDefault();
			selectResult(filteredResults[selectedIndex], input, dropdown);
		} else if (e.key === "Escape") {
			hideDropdown(dropdown);
			input.blur();
		}
	});

	input.addEventListener("focus", () => {
		if (filteredResults.length > 0) {
			renderDropdown(dropdown, filteredResults);
		}
	});

	clearBtn.addEventListener("click", () => {
		input.value = "";
		filteredResults = [];
		selectedIndex = -1;
		hideDropdown(dropdown);
		if (onSelect) onSelect("", "position");
	});

	// Click outside to close
	document.addEventListener("click", (e) => {
		const target = e.target as HTMLElement;
		if (!target.closest("#search-wrapper")) {
			hideDropdown(dropdown);
		}
	});
}

function renderDropdown(dropdown: HTMLElement, results: SearchResult[]): void {
	if (results.length === 0) {
		dropdown.innerHTML = '<div class="search-no-results">No results found</div>';
		dropdown.classList.remove("hidden");
		return;
	}

	const maxResults = 10;
	const limited = results.slice(0, maxResults);

	dropdown.innerHTML = limited
		.map(
			(r, i) => `
		<div class="search-result ${i === selectedIndex ? "selected" : ""}" data-result-index="${i}">
			<span class="search-result-kind">${r.kind === "position" ? "POS" : "TECH"}</span>
			<span class="search-result-name">${escapeHtml(r.name)}</span>
			${r.extra ? `<span class="search-result-extra">${escapeHtml(r.extra)}</span>` : ""}
		</div>
	`,
		)
		.join("");

	dropdown.classList.remove("hidden");

	// Click handlers
	const items = dropdown.querySelectorAll<HTMLElement>(".search-result");
	for (const item of items) {
		item.addEventListener("click", () => {
			const idx = Number.parseInt(item.dataset.resultIndex ?? "0", 10);
			const input = document.getElementById("search-input") as HTMLInputElement;
			selectResult(results[idx], input, dropdown);
		});
	}
}

function updateSelection(dropdown: HTMLElement): void {
	const items = dropdown.querySelectorAll<HTMLElement>(".search-result");
	for (let i = 0; i < items.length; i++) {
		items[i].classList.toggle("selected", i === selectedIndex);
	}
	// Scroll into view
	if (selectedIndex >= 0 && items[selectedIndex]) {
		items[selectedIndex].scrollIntoView({ block: "nearest" });
	}
}

function selectResult(result: SearchResult, input: HTMLInputElement, dropdown: HTMLElement): void {
	input.value = result.name;
	hideDropdown(dropdown);
	if (onSelect) {
		onSelect(result.id, result.kind);
	}
}

function hideDropdown(dropdown: HTMLElement): void {
	dropdown.classList.add("hidden");
}
