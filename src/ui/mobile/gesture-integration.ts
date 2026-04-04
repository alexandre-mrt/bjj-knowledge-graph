import { isLearned, markLearned, unmarkLearned } from "../../learning";
import type { GraphData } from "../../types";
import { THEME, escapeHtml } from "../../types";
import { onLongPress, onSwipe } from "../../utils/gestures";

// === Constants ===

const SWIPE_MIN_DISTANCE = 60;
const SWIPE_MAX_TIME = 400;
const SLIDE_ANIMATION_MS = 200;
const TOAST_DISPLAY_MS = 2500;
const VIBRATION_MS = 50;
const TOAST_Z_INDEX = 10000;

// === Card view swipe (category tab navigation) ===

export function enableCardViewSwipe(
	container: HTMLElement,
	onCategoryChange: (direction: "next" | "prev") => void,
): () => void {
	return onSwipe(
		container,
		(event) => {
			if (event.direction === "left") {
				animateSlide(container, "left");
				onCategoryChange("next");
			} else if (event.direction === "right") {
				animateSlide(container, "right");
				onCategoryChange("prev");
			}
		},
		{
			minDistance: SWIPE_MIN_DISTANCE,
			maxTime: SWIPE_MAX_TIME,
		},
	);
}

// === Long press to mark/unmark learned ===

export function enableLongPressLearn(container: HTMLElement, data: GraphData): () => void {
	const techniqueMap = new Map(data.techniques.map((t) => [t.id, t]));

	return onLongPress(container, (event) => {
		// Walk up from the event target to find a technique card
		const card = findTechniqueCard(event.target);
		if (!card) return;

		const techniqueId = card.dataset.techniqueId;
		if (!techniqueId) return;

		const technique = techniqueMap.get(techniqueId);
		if (!technique) return;

		// Visual feedback: subtle scale
		card.style.transition = `transform ${SLIDE_ANIMATION_MS}ms ease`;
		card.style.transform = "scale(0.96)";
		setTimeout(() => {
			card.style.transform = "";
		}, SLIDE_ANIMATION_MS);

		// Haptic feedback if supported
		tryVibrate(VIBRATION_MS);

		const learned = isLearned(techniqueId);

		if (learned) {
			unmarkLearned(techniqueId);
			showToast(`"${escapeHtml(technique.name)}" unmarked`, container);
		} else {
			markLearned(techniqueId);
			showToast(`"${escapeHtml(technique.name)}" marked as learned`, container);
		}
	});
}

// === Helpers ===

function findTechniqueCard(target: HTMLElement): HTMLElement | null {
	let current: HTMLElement | null = target;
	const MAX_DEPTH = 6;
	let depth = 0;

	while (current && depth < MAX_DEPTH) {
		if (current.dataset.techniqueId) {
			return current;
		}
		current = current.parentElement;
		depth++;
	}

	return null;
}

function animateSlide(container: HTMLElement, direction: "left" | "right"): void {
	const cardView = container.querySelector(".card-view") as HTMLElement | null;
	if (!cardView) return;

	const offset = direction === "left" ? "-30px" : "30px";

	cardView.style.transition = "none";
	cardView.style.transform = `translateX(${offset})`;
	cardView.style.opacity = "0.6";

	// Force reflow so the initial state is applied before the animation
	void cardView.offsetHeight;

	cardView.style.transition = `transform ${SLIDE_ANIMATION_MS}ms ease-out, opacity ${SLIDE_ANIMATION_MS}ms ease-out`;
	cardView.style.transform = "translateX(0)";
	cardView.style.opacity = "1";
}

function tryVibrate(ms: number): void {
	if (typeof navigator !== "undefined" && "vibrate" in navigator) {
		navigator.vibrate(ms);
	}
}

function showToast(message: string, container: HTMLElement): void {
	// Remove any existing toast
	const existing = container.querySelector(".gesture-toast");
	if (existing) {
		existing.remove();
	}

	const toast = document.createElement("div");
	toast.className = "gesture-toast";
	toast.textContent = message;

	Object.assign(toast.style, {
		position: "fixed",
		bottom: "80px",
		left: "50%",
		transform: "translateX(-50%)",
		background: THEME.surface,
		color: THEME.text,
		padding: "10px 20px",
		borderRadius: "8px",
		fontSize: "14px",
		zIndex: String(TOAST_Z_INDEX),
		boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
		border: `1px solid ${THEME.primary}`,
		opacity: "0",
		transition: "opacity 200ms ease",
		pointerEvents: "none",
	});

	container.appendChild(toast);

	// Fade in
	requestAnimationFrame(() => {
		toast.style.opacity = "1";
	});

	// Fade out and remove
	setTimeout(() => {
		toast.style.opacity = "0";
		setTimeout(() => {
			toast.remove();
		}, SLIDE_ANIMATION_MS);
	}, TOAST_DISPLAY_MS);
}
