import { CATEGORY_COLORS, TYPE_COLORS } from "../types";

export function initLegend(): void {
	const container = document.getElementById("legend");
	if (!container) return;

	let html = '<div class="legend-section">';
	html += "<h4>Position Categories</h4>";

	for (const [category, color] of Object.entries(CATEGORY_COLORS)) {
		html += `
			<div class="legend-item">
				<span class="legend-dot" style="background:${color};border:1px solid rgba(255,255,255,0.3)"></span>
				<span class="legend-label">${formatLabel(category)}</span>
			</div>
		`;
	}

	html += "</div><div class='legend-section'>";
	html += "<h4>Technique Types</h4>";

	for (const [type, color] of Object.entries(TYPE_COLORS)) {
		html += `
			<div class="legend-item">
				<span class="legend-line" style="background:${color}"></span>
				<span class="legend-label">${formatLabel(type)}</span>
			</div>
		`;
	}

	html += "</div>";
	container.innerHTML = html;
}

function formatLabel(s: string): string {
	return s
		.split("_")
		.map((w) => w.charAt(0).toUpperCase() + w.slice(1))
		.join(" ");
}
