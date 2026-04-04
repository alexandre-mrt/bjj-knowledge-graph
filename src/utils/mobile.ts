/**
 * Mobile detection utilities for the BJJ Knowledge Graph app.
 *
 * Uses matchMedia for reliable viewport detection and manages
 * CSS classes on <html> for responsive styling hooks.
 */

// === Constants ===

export const MOBILE_BREAKPOINT = 768;

const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`;

const PROBE_ELEMENT_ID = "__safe-area-probe";

// === Types ===

export interface SafeAreaInsets {
	readonly top: number;
	readonly bottom: number;
	readonly left: number;
	readonly right: number;
}

export interface MobileState {
	readonly isMobile: boolean;
	readonly isTouch: boolean;
	readonly viewportWidth: number;
	readonly viewportHeight: number;
	readonly safeAreaInsets: SafeAreaInsets;
}

// === SSR guard ===

function hasWindow(): boolean {
	return typeof window !== "undefined" && typeof document !== "undefined";
}

// === Core detection functions ===

export function isMobile(): boolean {
	if (!hasWindow()) return false;
	return window.matchMedia(MOBILE_QUERY).matches;
}

export function isTouchDevice(): boolean {
	if (!hasWindow()) return false;
	return "ontouchstart" in window || navigator.maxTouchPoints > 0;
}

// === Safe area insets ===

function readSafeAreaInsets(): SafeAreaInsets {
	if (!hasWindow()) {
		return { top: 0, bottom: 0, left: 0, right: 0 };
	}

	let probe = document.getElementById(PROBE_ELEMENT_ID);
	if (!probe) {
		probe = document.createElement("div");
		probe.id = PROBE_ELEMENT_ID;
		probe.style.cssText = [
			"position:fixed",
			"top:0",
			"left:0",
			"width:0",
			"height:0",
			"visibility:hidden",
			"pointer-events:none",
			"padding-top:env(safe-area-inset-top, 0px)",
			"padding-bottom:env(safe-area-inset-bottom, 0px)",
			"padding-left:env(safe-area-inset-left, 0px)",
			"padding-right:env(safe-area-inset-right, 0px)",
		].join(";");
		document.body.appendChild(probe);
	}

	const computed = getComputedStyle(probe);
	return {
		top: Number.parseFloat(computed.paddingTop) || 0,
		bottom: Number.parseFloat(computed.paddingBottom) || 0,
		left: Number.parseFloat(computed.paddingLeft) || 0,
		right: Number.parseFloat(computed.paddingRight) || 0,
	};
}

// === State aggregator ===

export function getMobileState(): MobileState {
	if (!hasWindow()) {
		return {
			isMobile: false,
			isTouch: false,
			viewportWidth: 0,
			viewportHeight: 0,
			safeAreaInsets: { top: 0, bottom: 0, left: 0, right: 0 },
		};
	}

	return {
		isMobile: isMobile(),
		isTouch: isTouchDevice(),
		viewportWidth: window.innerWidth,
		viewportHeight: window.innerHeight,
		safeAreaInsets: readSafeAreaInsets(),
	};
}

// === Reactive subscription ===

export function onMobileChange(callback: (isMobile: boolean) => void): () => void {
	if (!hasWindow()) {
		return () => {};
	}

	const mql = window.matchMedia(MOBILE_QUERY);
	const handler = (e: MediaQueryListEvent): void => {
		callback(e.matches);
	};

	mql.addEventListener("change", handler);
	return () => mql.removeEventListener("change", handler);
}

// === Initialization ===

let initialized = false;

export function initMobileDetection(): void {
	if (!hasWindow() || initialized) return;
	initialized = true;

	const root = document.documentElement;

	function updateClasses(mobile: boolean): void {
		root.classList.toggle("is-mobile", mobile);
		root.classList.toggle("is-touch", isTouchDevice());
	}

	// Set initial state
	updateClasses(isMobile());

	// Listen for changes
	onMobileChange(updateClasses);
}
