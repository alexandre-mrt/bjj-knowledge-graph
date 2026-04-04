const MOBILE_BREAKPOINT = 768;

const mobileQuery =
	typeof window !== "undefined" ? window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`) : null;

/** Returns true if the viewport is at or below the mobile breakpoint. */
export function isMobile(): boolean {
	return mobileQuery?.matches ?? false;
}

/** Returns true if the device supports touch input. */
export function isTouchDevice(): boolean {
	if (typeof window === "undefined") return false;
	return "ontouchstart" in window || navigator.maxTouchPoints > 0;
}
