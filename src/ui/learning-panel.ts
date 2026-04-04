import {
	getExperienceLevel,
	getLearnedTechniques,
	getProgressByCategory,
	getProgressByType,
	getSuggestions,
	onChange,
	setExperienceLevel,
} from "../learning";
import type { ExperienceLevel, Suggestion } from "../learning";
import type { GraphData } from "../types";
import { CATEGORY_COLORS, TYPE_COLORS, capitalize, escapeHtml } from "../types";

let currentData: GraphData | null = null;
let onNavigate: ((positionId: string) => void) | null = null;
const EXPERIENCE_LEVELS: readonly ExperienceLevel[] = [
	"beginner",
	"intermediate",
	"advanced",
	"expert",
];

export function initLearningPanel(
	data: GraphData,
	navigateHandler: (positionId: string) => void,
): void {
	currentData = data;
	onNavigate = navigateHandler;

	createPanelElement();
	attachToggleHandler();
	onChange(() => renderPanelContent());

	renderPanelContent();
}

function createPanelElement(): void {
	const existing = document.getElementById("learning-panel");
	if (existing) return;

	const panel = document.createElement("div");
	panel.id = "learning-panel";
	panel.className = "learning-panel hidden";
	panel.innerHTML = `
		<div class="learning-panel-header">
			<h2 class="learning-panel-title">Learning Progress</h2>
			<button id="learning-panel-close" type="button" title="Close">&times;</button>
		</div>
		<div id="learning-panel-content"></div>
	`;
	document.body.appendChild(panel);

	const closeBtn = panel.querySelector("#learning-panel-close");
	if (closeBtn) {
		closeBtn.addEventListener("click", () => togglePanel(false));
	}

	// Close on outside click
	document.addEventListener("click", (e) => {
		const target = e.target as HTMLElement;
		if (
			!panel.classList.contains("hidden") &&
			!panel.contains(target) &&
			target.id !== "learning-toggle" &&
			!target.closest("#learning-toggle")
		) {
			togglePanel(false);
		}
	});
}

function attachToggleHandler(): void {
	const btn = document.getElementById("learning-toggle");
	if (!btn) return;
	btn.addEventListener("click", (e) => {
		e.stopPropagation();
		const panel = document.getElementById("learning-panel");
		if (!panel) return;
		const isHidden = panel.classList.contains("hidden");
		togglePanel(isHidden);
	});
}

function togglePanel(show: boolean): void {
	const panel = document.getElementById("learning-panel");
	if (!panel) return;
	panel.classList.toggle("hidden", !show);
}

function renderPanelContent(): void {
	if (!currentData) return;
	const container = document.getElementById("learning-panel-content");
	if (!container) return;

	const learned = getLearnedTechniques();
	const totalTechniques = currentData.techniques.length;
	const learnedCount = learned.size;
	const percent = totalTechniques > 0 ? Math.round((learnedCount / totalTechniques) * 100) : 0;

	const catProgress = getProgressByCategory(currentData, learned);
	const typeProgress = getProgressByType(currentData, learned);
	const suggestions = getSuggestions(currentData, learned, getExperienceLevel());
	const currentLevel = getExperienceLevel();

	let html = "";

	// Experience level selector
	html += buildExperienceSelector(currentLevel);

	// Overall progress
	html += `
		<div class="learning-section">
			<h3 class="learning-section-title">Overall</h3>
			<div class="learning-overall">
				<span class="learning-overall-text">${learnedCount} / ${totalTechniques} techniques (${percent}%)</span>
				${buildProgressBar(percent, "var(--accent)")}
			</div>
		</div>
	`;

	// By category
	html += '<div class="learning-section"><h3 class="learning-section-title">By Category</h3>';
	for (const entry of catProgress) {
		const color =
			CATEGORY_COLORS[entry.label as keyof typeof CATEGORY_COLORS] ?? "var(--text-muted)";
		html += `
			<div class="learning-progress-row">
				<span class="learning-progress-label">${escapeHtml(capitalize(entry.label.replace(/_/g, " ")))}</span>
				<span class="learning-progress-count">${entry.learned}/${entry.total}</span>
				${buildProgressBar(entry.percent, color)}
			</div>
		`;
	}
	html += "</div>";

	// By type
	html += '<div class="learning-section"><h3 class="learning-section-title">By Type</h3>';
	for (const entry of typeProgress) {
		const color = TYPE_COLORS[entry.label] ?? "var(--text-muted)";
		html += `
			<div class="learning-progress-row">
				<span class="learning-progress-label">${escapeHtml(capitalize(entry.label))}</span>
				<span class="learning-progress-count">${entry.learned}/${entry.total}</span>
				${buildProgressBar(entry.percent, color)}
			</div>
		`;
	}
	html += "</div>";

	// Suggestions
	html += buildSuggestionsSection(suggestions);

	container.innerHTML = html;

	attachPanelHandlers(container);
}

function buildExperienceSelector(current: ExperienceLevel): string {
	let options = "";
	for (const level of EXPERIENCE_LEVELS) {
		const selected = level === current ? "selected" : "";
		options += `<option value="${level}" ${selected}>${capitalize(level)}</option>`;
	}
	return `
		<div class="learning-section">
			<h3 class="learning-section-title">Experience Level</h3>
			<select id="experience-level-select" class="learning-select">
				${options}
			</select>
		</div>
	`;
}

function buildProgressBar(percent: number, color: string): string {
	return `
		<div class="progress-bar">
			<div class="progress-bar-fill" style="width:${percent}%;background:${color}"></div>
		</div>
	`;
}

function buildSuggestionsSection(suggestions: readonly Suggestion[]): string {
	if (suggestions.length === 0) {
		return `
			<div class="learning-section">
				<h3 class="learning-section-title">What to Learn Next</h3>
				<p class="learning-empty">Mark some techniques as learned to get suggestions!</p>
			</div>
		`;
	}

	let html =
		'<div class="learning-section"><h3 class="learning-section-title">What to Learn Next</h3>';
	for (const s of suggestions) {
		html += `
			<div class="suggestion-card" data-suggest-position="${escapeHtml(s.positionId)}">
				<div class="suggestion-name">${escapeHtml(s.techniqueName)}</div>
				<div class="suggestion-position">${escapeHtml(s.positionName)}</div>
				<div class="suggestion-reason">${escapeHtml(s.reason)}</div>
			</div>
		`;
	}
	html += "</div>";
	return html;
}

function attachPanelHandlers(container: HTMLElement): void {
	// Experience level dropdown
	const select = container.querySelector<HTMLSelectElement>("#experience-level-select");
	if (select) {
		select.addEventListener("change", () => {
			setExperienceLevel(select.value as ExperienceLevel);
		});
	}

	// Suggestion click to navigate
	const cards = container.querySelectorAll<HTMLElement>(".suggestion-card");
	for (const card of cards) {
		card.addEventListener("click", (e) => {
			e.stopPropagation();
			const posId = card.dataset.suggestPosition;
			if (posId && onNavigate) {
				togglePanel(false);
				onNavigate(posId);
			}
		});
	}
}
