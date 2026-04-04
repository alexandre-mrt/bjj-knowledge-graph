/**
 * Mobile bottom sheet component.
 *
 * Replaces the desktop sidebar on mobile devices. Supports draggable
 * snap points (collapsed, peek, half, full) with velocity-based
 * momentum snapping via the Pointer Events API.
 */

import "./bottom-sheet.css";

// === Types ===

export interface BottomSheetContent {
	title: string;
	subtitle?: string;
	html: string;
	onClose?: () => void;
}

enum SnapPoint {
	Collapsed = 0,
	Peek = 1,
	Half = 2,
	Full = 3,
}

// === Constants ===

/** Peek snap: only 80px visible from the bottom. */
const PEEK_HEIGHT_PX = 80;

/** Half snap: 50% of viewport height. */
const HALF_RATIO = 0.5;

/** Full snap: 90% of viewport height (10% top gap for status bar). */
const FULL_RATIO = 0.9;

/** Velocity threshold (px/ms) to trigger momentum snapping. */
const VELOCITY_THRESHOLD = 0.5;

/** Minimum drag distance (px) to count as intentional. */
const MIN_DRAG_DISTANCE = 10;

// === State ===

let sheetEl: HTMLElement | null = null;
let backdropEl: HTMLElement | null = null;
let containerEl: HTMLElement | null = null;
let handleEl: HTMLElement | null = null;
let headerEl: HTMLElement | null = null;
let titleEl: HTMLElement | null = null;
let subtitleEl: HTMLElement | null = null;
let bodyEl: HTMLElement | null = null;

let currentSnap: SnapPoint = SnapPoint.Collapsed;
let activeContent: BottomSheetContent | null = null;

// Drag tracking
let isDragging = false;
let dragStartY = 0;
let dragStartTranslateY = 0;
let lastPointerY = 0;
let lastPointerTime = 0;
let pointerVelocity = 0;
let activePointerId: number | null = null;

// === DOM Creation ===

function buildDOM(): HTMLElement {
	const root = document.createElement("div");
	root.id = "bottom-sheet";
	root.className = "bottom-sheet collapsed";

	root.innerHTML = [
		'<div class="bottom-sheet-backdrop"></div>',
		'<div class="bottom-sheet-container">',
		'  <div class="bottom-sheet-handle"><div class="bottom-sheet-handle-bar"></div></div>',
		'  <div class="bottom-sheet-header">',
		'    <h3 class="bottom-sheet-title"></h3>',
		'    <span class="bottom-sheet-subtitle"></span>',
		"  </div>",
		'  <div class="bottom-sheet-body"></div>',
		"</div>",
	].join("");

	return root;
}

// === Snap point calculations ===

function getViewportHeight(): number {
	return window.innerHeight;
}

/** Returns the translateY value for each snap point. */
function getTranslateYForSnap(snap: SnapPoint): number {
	const vh = getViewportHeight();

	switch (snap) {
		case SnapPoint.Collapsed:
			return vh;
		case SnapPoint.Peek:
			return vh - PEEK_HEIGHT_PX;
		case SnapPoint.Half:
			return vh * (1 - HALF_RATIO);
		case SnapPoint.Full:
			return vh * (1 - FULL_RATIO);
	}
}

/** Given a translateY value, determine the nearest snap point. */
function getNearestSnap(translateY: number): SnapPoint {
	const snaps: readonly SnapPoint[] = [
		SnapPoint.Collapsed,
		SnapPoint.Peek,
		SnapPoint.Half,
		SnapPoint.Full,
	];

	let closest = SnapPoint.Collapsed;
	let minDist = Number.POSITIVE_INFINITY;

	for (const snap of snaps) {
		const dist = Math.abs(translateY - getTranslateYForSnap(snap));
		if (dist < minDist) {
			minDist = dist;
			closest = snap;
		}
	}

	return closest;
}

/** Get the next snap point in the given direction based on velocity. */
function getVelocitySnap(currentTranslateY: number, velocity: number): SnapPoint {
	const swipingDown = velocity > 0;
	const nearest = getNearestSnap(currentTranslateY);

	if (swipingDown) {
		// Swipe down: go one snap lower (or collapse)
		if (nearest <= SnapPoint.Collapsed) return SnapPoint.Collapsed;
		return (nearest - 1) as SnapPoint;
	}

	// Swipe up: go one snap higher (or full)
	if (nearest >= SnapPoint.Full) return SnapPoint.Full;
	return (nearest + 1) as SnapPoint;
}

// === Transform helpers ===

function setTranslateY(el: HTMLElement, y: number): void {
	el.style.transform = `translateY(${y}px)`;
}

function getCurrentTranslateY(): number {
	if (!containerEl) return getViewportHeight();
	const match = containerEl.style.transform.match(/translateY\(([^)]+)px\)/);
	if (match) return Number.parseFloat(match[1]);
	return getViewportHeight();
}

// === Backdrop opacity ===

function updateBackdropOpacity(translateY: number): void {
	if (!backdropEl) return;
	const vh = getViewportHeight();
	// Opacity from 0 (collapsed) to 1 (full)
	const progress = Math.max(0, Math.min(1, 1 - translateY / vh));
	backdropEl.style.opacity = String(progress);
}

// === Body scroll management ===

function updateBodyScroll(): void {
	if (!bodyEl) return;

	if (currentSnap === SnapPoint.Full) {
		bodyEl.style.overflowY = "auto";
		bodyEl.style.touchAction = "pan-y";
	} else {
		bodyEl.style.overflowY = "hidden";
		bodyEl.style.touchAction = "none";
	}
}

/**
 * Prevent document body from scrolling while the sheet is open
 * beyond the peek position.
 */
let savedBodyOverflow = "";

function lockBodyScroll(): void {
	savedBodyOverflow = document.body.style.overflow;
	document.body.style.overflow = "hidden";
}

function unlockBodyScroll(): void {
	document.body.style.overflow = savedBodyOverflow;
}

// === Snap animation ===

function snapTo(snap: SnapPoint): void {
	if (!containerEl || !sheetEl) return;

	currentSnap = snap;
	const translateY = getTranslateYForSnap(snap);

	containerEl.classList.remove("dragging");
	setTranslateY(containerEl, translateY);
	updateBackdropOpacity(translateY);
	updateBodyScroll();

	if (snap === SnapPoint.Collapsed) {
		sheetEl.classList.add("collapsed");
		sheetEl.classList.remove("open");
		unlockBodyScroll();

		if (activeContent?.onClose) {
			activeContent.onClose();
		}
		activeContent = null;
	} else {
		sheetEl.classList.remove("collapsed");
		if (snap > SnapPoint.Peek) {
			sheetEl.classList.add("open");
			lockBodyScroll();
		} else {
			sheetEl.classList.remove("open");
			unlockBodyScroll();
		}
	}
}

// === Pointer event handlers ===

function onPointerDown(e: PointerEvent): void {
	// Only handle primary pointer (left button / first touch)
	if (e.button !== 0) return;
	if (activePointerId !== null) return;

	const target = e.target as HTMLElement;

	// Allow body content scrolling when at full snap
	if (currentSnap === SnapPoint.Full && bodyEl?.contains(target)) {
		// Only start drag if body is scrolled to top and swiping down,
		// or if the drag target is handle/header
		if (bodyEl.scrollTop > 0) return;
	}

	// Only allow drag from handle, header, or body at non-full snap
	const isHandle = handleEl?.contains(target) ?? false;
	const isHeader = headerEl?.contains(target) ?? false;
	const isBody = bodyEl?.contains(target) ?? false;

	if (!isHandle && !isHeader && !isBody) return;

	activePointerId = e.pointerId;
	isDragging = false; // Will become true after MIN_DRAG_DISTANCE
	dragStartY = e.clientY;
	dragStartTranslateY = getCurrentTranslateY();
	lastPointerY = e.clientY;
	lastPointerTime = e.timeStamp;
	pointerVelocity = 0;

	// Capture pointer for tracking outside the element
	(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
}

function onPointerMove(e: PointerEvent): void {
	if (e.pointerId !== activePointerId) return;
	if (!containerEl) return;

	const deltaY = e.clientY - dragStartY;

	// Start dragging after threshold
	if (!isDragging) {
		if (Math.abs(deltaY) < MIN_DRAG_DISTANCE) return;
		isDragging = true;
		containerEl.classList.add("dragging");
	}

	// At full snap with body content, allow scroll-then-drag
	if (currentSnap === SnapPoint.Full && bodyEl && bodyEl.scrollTop > 0 && deltaY < 0) {
		return;
	}

	// Calculate velocity (px/ms)
	const dt = e.timeStamp - lastPointerTime;
	if (dt > 0) {
		pointerVelocity = (e.clientY - lastPointerY) / dt;
	}
	lastPointerY = e.clientY;
	lastPointerTime = e.timeStamp;

	// Calculate new translateY with bounds
	const fullY = getTranslateYForSnap(SnapPoint.Full);
	const collapsedY = getTranslateYForSnap(SnapPoint.Collapsed);
	const newY = Math.max(fullY, Math.min(collapsedY, dragStartTranslateY + deltaY));

	setTranslateY(containerEl, newY);
	updateBackdropOpacity(newY);

	e.preventDefault();
}

function onPointerUp(e: PointerEvent): void {
	if (e.pointerId !== activePointerId) return;
	activePointerId = null;

	if (!containerEl) return;

	containerEl.classList.remove("dragging");

	if (!isDragging) return;
	isDragging = false;

	const currentY = getCurrentTranslateY();

	// Velocity-based snapping
	if (Math.abs(pointerVelocity) > VELOCITY_THRESHOLD) {
		snapTo(getVelocitySnap(currentY, pointerVelocity));
	} else {
		snapTo(getNearestSnap(currentY));
	}
}

function onPointerCancel(e: PointerEvent): void {
	if (e.pointerId !== activePointerId) return;
	activePointerId = null;
	isDragging = false;

	if (!containerEl) return;
	containerEl.classList.remove("dragging");

	// Snap back to current
	snapTo(currentSnap);
}

// === Event binding ===

function attachEvents(): void {
	if (!containerEl || !backdropEl) return;

	containerEl.addEventListener("pointerdown", onPointerDown);
	containerEl.addEventListener("pointermove", onPointerMove);
	containerEl.addEventListener("pointerup", onPointerUp);
	containerEl.addEventListener("pointercancel", onPointerCancel);

	// Tap backdrop to close
	backdropEl.addEventListener("pointerup", (e) => {
		// Only close if it was a tap (no drag)
		if (e.target === backdropEl) {
			closeBottomSheet();
		}
	});

	// Re-calculate snap on resize (orientation change, keyboard, etc.)
	window.addEventListener("resize", () => {
		if (currentSnap !== SnapPoint.Collapsed) {
			snapTo(currentSnap);
		}
	});
}

// === Public API ===

export function initBottomSheet(): void {
	// Avoid double-init
	if (sheetEl) return;

	const root = buildDOM();
	document.body.appendChild(root);

	sheetEl = root;
	backdropEl = root.querySelector(".bottom-sheet-backdrop");
	containerEl = root.querySelector(".bottom-sheet-container");
	handleEl = root.querySelector(".bottom-sheet-handle");
	headerEl = root.querySelector(".bottom-sheet-header");
	titleEl = root.querySelector(".bottom-sheet-title");
	subtitleEl = root.querySelector(".bottom-sheet-subtitle");
	bodyEl = root.querySelector(".bottom-sheet-body");

	// Start in collapsed position
	if (containerEl) {
		setTranslateY(containerEl, getViewportHeight());
	}

	attachEvents();
}

export function openBottomSheet(content: BottomSheetContent): void {
	if (!sheetEl || !titleEl || !subtitleEl || !bodyEl) {
		initBottomSheet();
	}

	if (!titleEl || !subtitleEl || !bodyEl) return;

	activeContent = content;
	titleEl.textContent = content.title;

	if (content.subtitle) {
		subtitleEl.textContent = content.subtitle;
		subtitleEl.style.display = "";
	} else {
		subtitleEl.textContent = "";
		subtitleEl.style.display = "none";
	}

	bodyEl.innerHTML = content.html;
	bodyEl.scrollTop = 0;

	// Animate to half snap
	snapTo(SnapPoint.Half);
}

export function closeBottomSheet(): void {
	snapTo(SnapPoint.Collapsed);
}

export function isBottomSheetOpen(): boolean {
	return currentSnap !== SnapPoint.Collapsed;
}
