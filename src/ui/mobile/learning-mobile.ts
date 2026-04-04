import {
	getExperienceLevel,
	getLearnedTechniques,
	getProgressByCategory,
	getProgressByType,
	getSuggestions,
	onChange,
	setExperienceLevel,
} from "../../learning";
import type { ExperienceLevel, ProgressEntry, Suggestion } from "../../learning";
import type { GraphData, TechniqueType } from "../../types";
import { CATEGORY_COLORS, TYPE_COLORS, capitalize, escapeHtml } from "../../types";
import "./learning-mobile.css";

// === Constants ===

const EXPERIENCE_LEVELS: readonly ExperienceLevel[] = [
	"beginner",
	"intermediate",
	"advanced",
	"expert",
] as const;

const CIRCLE_RADIUS = 54;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

// === State ===

let activeCategoryFilter: string | null = null;
let unsubscribeOnChange: (() => void) | null = null;

// === Main export ===

export function renderMobileLearningView(
	container: HTMLElement,
	data: GraphData,
	onPositionClick: (positionId: string) => void,
): void {
	activeCategoryFilter = null;

	// Clean up previous listener to prevent memory leak
	if (unsubscribeOnChange) {
		unsubscribeOnChange();
		unsubscribeOnChange = null;
	}

	const wrapper = document.createElement("div");
	wrapper.className = "learning-mobile";
	container.innerHTML = "";
	container.appendChild(wrapper);

	function render(): void {
		const learned = getLearnedTechniques();
		const totalTechniques = data.techniques.length;
		const learnedCount = learned.size;
		const percent = totalTechniques > 0 ? Math.round((learnedCount / totalTechniques) * 100) : 0;
		const currentLevel = getExperienceLevel();
		const catProgress = getProgressByCategory(data, learned);
		const typeProgress = getProgressByType(data, learned);
		const allSuggestions = getSuggestions(data, learned, currentLevel);
		const suggestions = filterSuggestionsByCategory(allSuggestions, data);
		const techniqueTypeMap = buildTechniqueTypeMap(data);

		wrapper.innerHTML = "";
		wrapper.appendChild(buildProgressCard(percent, learnedCount, totalTechniques, currentLevel));
		wrapper.appendChild(buildCategorySection(catProgress));
		wrapper.appendChild(buildTypeSection(typeProgress));
		wrapper.appendChild(buildSuggestionsSection(suggestions, techniqueTypeMap));

		attachLevelHandlers(wrapper);
		attachCategoryFilterHandlers(wrapper, render);
		attachSuggestionHandlers(wrapper, onPositionClick);
	}

	render();
	unsubscribeOnChange = onChange(render);
}

// === Filter logic ===

function filterSuggestionsByCategory(
	suggestions: readonly Suggestion[],
	data: GraphData,
): readonly Suggestion[] {
	if (activeCategoryFilter === null) return suggestions;

	const positionMap = new Map(data.positions.map((p) => [p.id, p]));
	return suggestions.filter((s) => {
		const pos = positionMap.get(s.positionId);
		return pos?.category === activeCategoryFilter;
	});
}

function buildTechniqueTypeMap(data: GraphData): ReadonlyMap<string, TechniqueType> {
	return new Map(data.techniques.map((t) => [t.id, t.type]));
}

// === Progress Card ===

function buildProgressCard(
	percent: number,
	learnedCount: number,
	totalTechniques: number,
	currentLevel: ExperienceLevel,
): HTMLElement {
	const card = document.createElement("div");
	card.className = "lm-progress-card";

	const dashoffset = CIRCLE_CIRCUMFERENCE * (1 - percent / 100);

	card.innerHTML = `
		<div class="lm-circle-container">
			<svg class="lm-circle-svg" viewBox="0 0 120 120">
				<circle class="lm-circle-bg" cx="60" cy="60" r="${CIRCLE_RADIUS}" />
				<circle class="lm-circle-fill" cx="60" cy="60" r="${CIRCLE_RADIUS}"
					stroke-dasharray="${CIRCLE_CIRCUMFERENCE}"
					stroke-dashoffset="${dashoffset}"
					transform="rotate(-90 60 60)" />
				<text class="lm-circle-text-count" x="60" y="56" text-anchor="middle"
					dominant-baseline="middle">${learnedCount} / ${totalTechniques}</text>
				<text class="lm-circle-text-percent" x="60" y="74" text-anchor="middle"
					dominant-baseline="middle">${percent}%</text>
			</svg>
		</div>
		<div class="lm-level-pills">
			${EXPERIENCE_LEVELS.map(
				(level) =>
					`<button type="button" class="lm-level-pill" data-level="${level}"
						aria-pressed="${level === currentLevel}">${capitalize(level)}</button>`,
			).join("")}
		</div>
	`;

	return card;
}

// === Category Progress Section ===

function buildCategorySection(progress: readonly ProgressEntry[]): HTMLElement {
	const section = document.createElement("div");
	section.className = "lm-section";

	const title = document.createElement("h3");
	title.className = "lm-section-title";
	title.textContent = "By Category";
	section.appendChild(title);

	for (const entry of progress) {
		const color =
			CATEGORY_COLORS[entry.label as keyof typeof CATEGORY_COLORS] ?? "var(--text-muted)";
		const isActive = activeCategoryFilter === null || activeCategoryFilter === entry.label;
		section.appendChild(buildProgressRow(entry, color, true, isActive));
	}

	return section;
}

// === Type Progress Section ===

function buildTypeSection(progress: readonly ProgressEntry[]): HTMLElement {
	const section = document.createElement("div");
	section.className = "lm-section";

	const title = document.createElement("h3");
	title.className = "lm-section-title";
	title.textContent = "By Type";
	section.appendChild(title);

	for (const entry of progress) {
		const color = TYPE_COLORS[entry.label] ?? "var(--text-muted)";
		section.appendChild(buildProgressRow(entry, color, false, true));
	}

	return section;
}

// === Shared progress row builder ===

function buildProgressRow(
	entry: ProgressEntry,
	color: string,
	filterable: boolean,
	isActive: boolean,
): HTMLElement {
	const row = document.createElement("div");
	row.className = "lm-progress-row";

	if (filterable) {
		row.dataset.categoryFilter = entry.label;
		row.setAttribute("aria-pressed", String(isActive));
		row.setAttribute("role", "button");
	}

	const label = escapeHtml(capitalize(entry.label.replace(/_/g, " ")));

	row.innerHTML = `
		<span class="lm-progress-label">${label}</span>
		<span class="lm-progress-count">${entry.learned}/${entry.total}</span>
		<div class="lm-bar-track">
			<div class="lm-bar-fill" style="width:${entry.percent}%;background:${color}"></div>
		</div>
	`;

	return row;
}

// === Suggestions Section ===

function buildSuggestionsSection(
	suggestions: readonly Suggestion[],
	techniqueTypeMap: ReadonlyMap<string, TechniqueType>,
): HTMLElement {
	const section = document.createElement("div");
	section.className = "lm-section";

	const title = document.createElement("h3");
	title.className = "lm-section-title";
	title.textContent = "What to Learn Next";
	section.appendChild(title);

	if (suggestions.length === 0) {
		const empty = document.createElement("p");
		empty.className = "lm-empty";
		empty.textContent = "Mark some techniques as learned to get suggestions!";
		section.appendChild(empty);
		return section;
	}

	const scroll = document.createElement("div");
	scroll.className = "lm-suggestions-scroll";

	for (const suggestion of suggestions) {
		scroll.appendChild(buildSuggestionCard(suggestion, techniqueTypeMap));
	}

	section.appendChild(scroll);
	return section;
}

function buildSuggestionCard(
	suggestion: Suggestion,
	techniqueTypeMap: ReadonlyMap<string, TechniqueType>,
): HTMLElement {
	const card = document.createElement("div");
	card.className = "lm-suggestion-card";
	card.dataset.positionId = suggestion.positionId;

	const techType = techniqueTypeMap.get(suggestion.techniqueId);
	const badgeHtml = techType ? buildTypeBadge(techType) : "";

	card.innerHTML = `
		<div class="lm-suggestion-name">${escapeHtml(suggestion.techniqueName)}</div>
		<div class="lm-suggestion-position">${escapeHtml(suggestion.positionName)}</div>
		<div class="lm-suggestion-reason">${escapeHtml(suggestion.reason)}</div>
		${badgeHtml}
	`;

	return card;
}

function buildTypeBadge(type: TechniqueType): string {
	const color = TYPE_COLORS[type] ?? "#9ca3af";
	return `<span class="lm-suggestion-badge" style="background:${color}20;color:${color};border:1px solid ${color}40">${capitalize(type)}</span>`;
}

// === Event handler attachment ===

function attachLevelHandlers(wrapper: HTMLElement): void {
	const pills = wrapper.querySelectorAll<HTMLButtonElement>(".lm-level-pill");
	for (const pill of pills) {
		pill.addEventListener("click", () => {
			const level = pill.dataset.level as ExperienceLevel | undefined;
			if (level && EXPERIENCE_LEVELS.includes(level)) {
				setExperienceLevel(level);
				// onChange callback will trigger rerender
			}
		});
	}
}

function attachCategoryFilterHandlers(wrapper: HTMLElement, rerender: () => void): void {
	const rows = wrapper.querySelectorAll<HTMLElement>("[data-category-filter]");
	for (const row of rows) {
		row.addEventListener("click", () => {
			const category = row.dataset.categoryFilter ?? null;
			if (activeCategoryFilter === category) {
				activeCategoryFilter = null;
			} else {
				activeCategoryFilter = category;
			}
			rerender();
		});
	}
}

function attachSuggestionHandlers(
	wrapper: HTMLElement,
	onPositionClick: (positionId: string) => void,
): void {
	const cards = wrapper.querySelectorAll<HTMLElement>(".lm-suggestion-card");
	for (const card of cards) {
		card.addEventListener("click", () => {
			const posId = card.dataset.positionId;
			if (posId) {
				onPositionClick(posId);
			}
		});
	}
}
