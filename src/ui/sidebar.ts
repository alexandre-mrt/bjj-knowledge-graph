import { getConfidence, isLearned, markLearned, unmarkLearned } from "../learning";
import { syncAfterLearn, syncAfterUnlearn } from "../supabase/sync-manager";
import type { GraphData, Position, Technique, TechniqueType } from "../types";
import { DIFFICULTY_COLORS, THEME, TYPE_COLORS, capitalize, escapeHtml } from "../types";
import { getNote, renderNoteEditor } from "./notes";

function extractYouTubeVideoId(url: string): string | null {
	try {
		const parsed = new URL(url);
		const vParam = parsed.searchParams.get("v");
		if (vParam) return vParam;
		// Handle youtu.be short links
		if (parsed.hostname === "youtu.be") return parsed.pathname.slice(1);
		// Handle /embed/ URLs
		const embedMatch = parsed.pathname.match(/\/embed\/([^/?]+)/);
		if (embedMatch) return embedMatch[1];
	} catch {
		return null;
	}
	return null;
}

function extractYouTubeTimestamp(url: string): number {
	try {
		const parsed = new URL(url);
		const t = parsed.searchParams.get("t");
		if (!t) return 0;
		// Handle "123s" or "123" format
		return Number.parseInt(t.replace(/s$/, ""), 10) || 0;
	} catch {
		return 0;
	}
}

const TYPE_ORDER: TechniqueType[] = [
	"submission",
	"sweep",
	"escape",
	"pass",
	"takedown",
	"transition",
];

let currentData: GraphData | null = null;
let onTechniqueClick: ((techniqueId: string) => void) | null = null;
let onPositionNavigate: ((positionId: string) => void) | null = null;
let currentPositionId: string | null = null;
let justOpened = false;

export function initSidebar(
	data: GraphData,
	techClickHandler?: (techniqueId: string) => void,
	positionNavigateHandler?: (positionId: string) => void,
): void {
	currentData = data;
	onTechniqueClick = techClickHandler ?? null;
	onPositionNavigate = positionNavigateHandler ?? null;

	const closeBtn = document.getElementById("sidebar-close");
	if (closeBtn) {
		closeBtn.addEventListener("click", closeSidebar);
	}

	// Delegated click handler for technique links
	const content = document.getElementById("sidebar-content");
	if (content) {
		content.addEventListener("click", (event) => {
			const link = (event.target as HTMLElement).closest<HTMLAnchorElement>(".technique-link");
			if (!link) return;
			event.preventDefault();
			event.stopPropagation();
			handleTechniqueLinkClick(link);
		});
	}

	// Click outside to close (including SVG background)
	document.addEventListener("click", (event) => {
		const sidebar = document.getElementById("sidebar");
		const target = event.target as HTMLElement;
		if (
			sidebar &&
			!justOpened &&
			!sidebar.classList.contains("hidden") &&
			!sidebar.contains(target) &&
			!target.closest(".node-group") &&
			!target.closest("#toolbar") &&
			!target.closest("#flow-panel") &&
			!target.closest(".context-menu")
		) {
			closeSidebar();
		}
	});
}

export function openSidebar(positionId: string): void {
	if (!currentData) return;

	const position = currentData.positions.find((p) => p.id === positionId);
	if (!position) return;

	currentPositionId = positionId;
	const techniques = currentData.techniques.filter((t) => t.fromPosition === positionId);
	const sidebar = document.getElementById("sidebar");
	const content = document.getElementById("sidebar-content");
	if (!sidebar || !content) return;

	content.innerHTML = buildSidebarHTML(position, techniques);
	sidebar.classList.remove("hidden");

	// Guard against the same click event closing the sidebar immediately
	justOpened = true;
	requestAnimationFrame(() => {
		justOpened = false;
	});

	// Attach technique expand handlers
	attachTechniqueHandlers(content, techniques);
}

export function closeSidebar(): void {
	const sidebar = document.getElementById("sidebar");
	if (!sidebar) return;
	sidebar.classList.add("hidden");
}

function buildSidebarHTML(position: Position, techniques: Technique[]): string {
	const giTag = position.gi && position.noGi ? "Universal" : position.gi ? "Gi" : "No-Gi";

	let html = `
		<div class="sidebar-header">
			<h2 class="sidebar-title">${escapeHtml(position.name)}</h2>
			<span class="category-badge" style="background:${getCategoryBg(position.category)}">${escapeHtml(position.category)}</span>
		</div>
		<p class="sidebar-desc">${escapeHtml(position.description ?? "No description available.")}</p>
		<div class="sidebar-meta">
			<span class="meta-tag">${escapeHtml(giTag)}</span>
			${position.dominance ? `<span class="meta-tag dominance">${escapeHtml(position.dominance)}</span>` : ""}
		</div>
		<hr class="sidebar-divider" />
		<h3 class="sidebar-section-title">Techniques (${techniques.length})</h3>
		<div class="sidebar-type-filters" data-sidebar-filters>
			<button class="sidebar-filter-btn active" data-filter-type="all">All</button>
	`;

	// Group by type and build filter buttons
	const grouped = groupByType(techniques);
	for (const type of TYPE_ORDER) {
		const group = grouped.get(type);
		if (!group || group.length === 0) continue;
		const color = TYPE_COLORS[type] ?? THEME.textMuted;
		html += `<button class="sidebar-filter-btn" data-filter-type="${type}" style="--filter-color:${color}">${pluralize(type)}</button>`;
	}
	html += "</div>";

	for (const type of TYPE_ORDER) {
		const group = grouped.get(type);
		if (!group || group.length === 0) continue;

		const color = TYPE_COLORS[type] ?? THEME.textMuted;
		html += `
			<div class="technique-group" data-group-type="${type}">
				<h4 class="technique-group-title" style="color:${color}">
					${pluralize(type)} (${group.length})
				</h4>
		`;

		for (const tech of group) {
			const hasNote = getNote(tech.id) !== null;
			html += buildTechniqueCard(tech, hasNote);
		}

		html += "</div>";
	}

	return html;
}

function buildVideoThumbnail(tech: Technique): string {
	if (!tech.videoUrl) return "";
	const videoId = extractYouTubeVideoId(tech.videoUrl);
	if (!videoId) return "";

	const thumbUrl = `https://img.youtube.com/vi/${encodeURIComponent(videoId)}/mqdefault.jpg`;
	return `
		<div class="video-thumbnail">
			<img src="${escapeHtml(thumbUrl)}" alt="Video" loading="lazy" />
			<span class="video-play-overlay">&#9654;</span>
		</div>
	`;
}

function buildVideoPlayer(tech: Technique): string {
	if (!tech.videoUrl) return "";
	const videoId = extractYouTubeVideoId(tech.videoUrl);
	if (!videoId) return "";

	const timestamp = extractYouTubeTimestamp(tech.videoUrl);
	const embedUrl = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?start=${timestamp}&autoplay=0`;

	return `
		<div class="video-player">
			<div class="video-player-loading">Loading video...</div>
			<iframe
				src="${escapeHtml(embedUrl)}"
				allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
				allowfullscreen
				loading="lazy"
			></iframe>
			<a class="video-youtube-link" href="${escapeHtml(tech.videoUrl)}" target="_blank" rel="noopener noreferrer">
				Open in YouTube &#8599;
			</a>
		</div>
	`;
}

function buildLearnedToggle(techId: string): string {
	const learned = isLearned(techId);
	const confidence = getConfidence(techId);
	const checkedAttr = learned ? "checked" : "";
	const starsHtml = learned ? buildConfidenceStars(techId, confidence) : "";

	return `
		<div class="learned-toggle" data-learned-tech="${escapeHtml(techId)}">
			<label class="learned-checkbox-label" title="Mark as learned">
				<input type="checkbox" class="learned-checkbox" data-learned-cb="${escapeHtml(techId)}" ${checkedAttr} />
				<span class="learned-checkmark">${learned ? "&#10003;" : ""}</span>
			</label>
			${starsHtml}
		</div>
	`;
}

function buildConfidenceStars(techId: string, confidence: number): string {
	let html = `<span class="confidence-stars" data-confidence-for="${escapeHtml(techId)}">`;
	for (let i = 1; i <= 5; i++) {
		const filled = i <= confidence ? "filled" : "";
		html += `<span class="confidence-star ${filled}" data-star-value="${i}">&#9733;</span>`;
	}
	html += "</span>";
	return html;
}

function buildTechniqueCard(tech: Technique, hasNote: boolean): string {
	const diffColor = DIFFICULTY_COLORS[tech.difficulty ?? ""] ?? THEME.textMuted;
	const giTag = tech.gi && tech.noGi ? "Universal" : tech.gi ? "Gi" : "No-Gi";

	return `
		<div class="technique-card" data-technique-id="${escapeHtml(tech.id)}">
			<div class="technique-header">
				${buildLearnedToggle(tech.id)}
				<span class="technique-name">${escapeHtml(tech.name)}</span>
				${hasNote ? '<span class="note-badge" title="Has notes">&#128221;</span>' : ""}
				${buildVideoThumbnail(tech)}
			</div>
			<p class="technique-desc">${escapeHtml(tech.description ?? "")}</p>
			<div class="technique-tags">
				${tech.difficulty ? `<span class="diff-badge" style="border-color:${diffColor};color:${diffColor}">${escapeHtml(tech.difficulty)}</span>` : ""}
				<span class="gi-tag">${escapeHtml(giTag)}</span>
				${tech.style ? `<span class="style-tag">${escapeHtml(tech.style)}</span>` : ""}
				${tech.famousFor ? `<span class="famous-tag">${escapeHtml(tech.famousFor)}</span>` : ""}
			</div>
			<div class="technique-details hidden" data-details-for="${escapeHtml(tech.id)}"></div>
			<div class="technique-notes" data-notes-for="${escapeHtml(tech.id)}"></div>
		</div>
	`;
}

function attachTechniqueHandlers(container: HTMLElement, techniques: Technique[]): void {
	const cards = container.querySelectorAll<HTMLElement>(".technique-card");

	for (const card of cards) {
		const techId = card.dataset.techniqueId;
		if (!techId) continue;

		const tech = techniques.find((t) => t.id === techId);
		if (!tech) continue;

		card.addEventListener("click", (e) => {
			e.stopPropagation();
			toggleTechniqueDetails(card, tech);
		});
	}

	// Learned toggle handlers
	attachLearnedHandlers(container);

	// Sidebar type filter buttons
	const filterBtns = container.querySelectorAll<HTMLElement>("[data-filter-type]");
	for (const btn of filterBtns) {
		btn.addEventListener("click", (e) => {
			e.stopPropagation();
			const filterType = btn.dataset.filterType;
			if (!filterType) return;

			// Update active state
			for (const b of filterBtns) b.classList.remove("active");
			btn.classList.add("active");

			// Show/hide technique groups
			const groups = container.querySelectorAll<HTMLElement>("[data-group-type]");
			for (const group of groups) {
				group.style.display =
					filterType === "all" || group.dataset.groupType === filterType ? "" : "none";
			}
		});
	}
}

function toggleTechniqueDetails(card: HTMLElement, tech: Technique): void {
	const detailsEl = card.querySelector<HTMLElement>(`[data-details-for="${tech.id}"]`);
	const notesEl = card.querySelector<HTMLElement>(`[data-notes-for="${tech.id}"]`);
	if (!detailsEl) return;

	const isHidden = detailsEl.classList.contains("hidden");

	if (isHidden) {
		// Build details content — video player first (lazy: only on expand)
		let detailsHTML = buildVideoPlayer(tech);

		if (tech.counters && tech.counters.length > 0) {
			const counterLinks = tech.counters.map((cid) => buildTechniqueLink(cid)).join(", ");
			detailsHTML += `<p class="detail-item"><strong>Counters:</strong> ${counterLinks}</p>`;
		}

		if (tech.attackChains && tech.attackChains.length > 0) {
			const chainLinks = tech.attackChains.map((cid) => buildTechniqueLink(cid)).join(" &rarr; ");
			detailsHTML += `<p class="detail-item"><strong>Attack chain:</strong> ${chainLinks}</p>`;

			if (onTechniqueClick) {
				detailsHTML += `<button class="flow-chain-btn">Show chain in flow mode</button>`;
			}
		}

		detailsEl.innerHTML = detailsHTML;
		detailsEl.classList.remove("hidden");

		// Render notes section
		if (notesEl) {
			renderNoteEditor(notesEl, tech.id);
		}

		// Attach flow chain button
		const chainBtn = detailsEl.querySelector<HTMLElement>(".flow-chain-btn");
		if (chainBtn && onTechniqueClick) {
			const handler = onTechniqueClick;
			chainBtn.addEventListener("click", (e) => {
				e.stopPropagation();
				handler(tech.id);
			});
		}
	} else {
		detailsEl.classList.add("hidden");
		detailsEl.innerHTML = "";
		if (notesEl) {
			notesEl.innerHTML = "";
		}
	}
}

// === Technique link helpers ===

function buildTechniqueLink(techniqueId: string): string {
	const tech = currentData?.techniques.find((t) => t.id === techniqueId);
	if (!tech) return escapeHtml(techniqueId);

	return `<a class="technique-link" data-technique-id="${escapeHtml(tech.id)}" data-position-id="${escapeHtml(tech.fromPosition)}">${escapeHtml(tech.name)}</a>`;
}

function handleTechniqueLinkClick(link: HTMLAnchorElement): void {
	const positionId = link.dataset.positionId;
	const techniqueId = link.dataset.techniqueId;
	if (!positionId || !techniqueId) return;

	if (positionId === currentPositionId) {
		// Same position: scroll to the technique card and flash it
		const card = document.querySelector<HTMLElement>(
			`.technique-card[data-technique-id="${CSS.escape(techniqueId)}"]`,
		);
		if (card) {
			card.scrollIntoView({ behavior: "smooth", block: "center" });
			card.classList.remove("flash-highlight");
			// Force reflow to restart animation
			void card.offsetWidth;
			card.classList.add("flash-highlight");
			card.addEventListener("animationend", () => card.classList.remove("flash-highlight"), {
				once: true,
			});
		}
	} else if (onPositionNavigate) {
		// Different position: navigate the graph to that node
		onPositionNavigate(positionId);
	}
}

// === Learned toggle handlers ===

function attachLearnedHandlers(container: HTMLElement): void {
	const checkboxes = container.querySelectorAll<HTMLInputElement>(".learned-checkbox");
	for (const cb of checkboxes) {
		cb.addEventListener("click", (e) => e.stopPropagation());
		cb.addEventListener("change", (e) => {
			e.stopPropagation();
			const techId = cb.dataset.learnedCb;
			if (!techId) return;
			if (cb.checked) {
				markLearned(techId);
				syncAfterLearn(techId, 3);
			} else {
				unmarkLearned(techId);
				syncAfterUnlearn(techId);
			}
			// Re-render the toggle area
			const toggleEl = cb.closest<HTMLElement>("[data-learned-tech]");
			if (toggleEl) {
				toggleEl.outerHTML = buildLearnedToggle(techId);
				// Re-attach handlers for this new element
				const card = container.querySelector<HTMLElement>(
					`[data-technique-id="${CSS.escape(techId)}"]`,
				);
				if (card) {
					const newCb = card.querySelector<HTMLInputElement>(".learned-checkbox");
					if (newCb) {
						newCb.addEventListener("click", (ev) => ev.stopPropagation());
						newCb.addEventListener("change", () => {
							if (currentPositionId) openSidebar(currentPositionId);
						});
					}
					attachStarHandlers(card);
				}
			}
		});
	}

	attachStarHandlers(container);
}

function attachStarHandlers(container: HTMLElement): void {
	const starSpans = container.querySelectorAll<HTMLElement>(".confidence-star");
	for (const star of starSpans) {
		star.addEventListener("click", (e) => {
			e.stopPropagation();
			const value = Number(star.dataset.starValue);
			const starsContainer = star.closest<HTMLElement>("[data-confidence-for]");
			if (!starsContainer) return;
			const techId = starsContainer.dataset.confidenceFor;
			if (!techId || Number.isNaN(value)) return;
			markLearned(techId, value);
			syncAfterLearn(techId, value);
			// Update star display
			const allStars = starsContainer.querySelectorAll<HTMLElement>(".confidence-star");
			for (const s of allStars) {
				const sv = Number(s.dataset.starValue);
				s.classList.toggle("filled", sv <= value);
			}
		});
	}
}

// === Helpers ===

function groupByType(techniques: Technique[]): Map<TechniqueType, Technique[]> {
	const map = new Map<TechniqueType, Technique[]>();
	for (const tech of techniques) {
		const existing = map.get(tech.type) ?? [];
		existing.push(tech);
		map.set(tech.type, existing);
	}
	return map;
}

function pluralize(type: string): string {
	const irregulars: Record<string, string> = { pass: "Passes", escape: "Escapes" };
	return irregulars[type] ?? `${capitalize(type)}s`;
}

function getCategoryBg(category: string): string {
	const colors: Record<string, string> = {
		standing: "rgba(255,255,255,0.2)",
		top: "rgba(245,158,11,0.3)",
		bottom: "rgba(6,182,212,0.3)",
		leg_lock: "rgba(239,68,68,0.3)",
		transitional: "rgba(156,163,175,0.3)",
	};
	return colors[category] ?? colors.transitional;
}
