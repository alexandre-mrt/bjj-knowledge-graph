/**
 * Touch gesture utilities for the BJJ Knowledge Graph app.
 *
 * Provides swipe detection and long-press handling using the
 * Pointer Events API for unified mouse/touch/pen support.
 */

// === Constants ===

const DEFAULT_SWIPE_THRESHOLD = 50;
const DEFAULT_SWIPE_RESTRAINT = 100;
const DEFAULT_SWIPE_TIMEOUT = 300;
const DEFAULT_LONG_PRESS_DURATION = 500;
const LONG_PRESS_MOVE_TOLERANCE = 10;
const HAPTIC_DURATION = 50;

const PRESSING_CLASS = "pressing";

// === Types ===

export interface SwipeOptions {
	/** Minimum swipe distance in px (default: 50) */
	readonly threshold?: number;
	/** Maximum perpendicular movement in px (default: 100) */
	readonly restraint?: number;
	/** Maximum swipe duration in ms (default: 300) */
	readonly timeout?: number;
}

export type SwipeDirection = "left" | "right" | "up" | "down";
export type SwipeCallback = (direction: SwipeDirection) => void;

export interface LongPressOptions {
	/** Duration in ms before triggering (default: 500) */
	readonly duration?: number;
}

export type LongPressCallback = (element: HTMLElement, event: PointerEvent) => void;

// === SwipeDetector ===

export class SwipeDetector {
	private readonly element: HTMLElement;
	private readonly callback: SwipeCallback;
	private readonly threshold: number;
	private readonly restraint: number;
	private readonly timeout: number;

	private startX = 0;
	private startY = 0;
	private startTime = 0;

	private readonly handlePointerDown: (e: PointerEvent) => void;
	private readonly handlePointerUp: (e: PointerEvent) => void;

	constructor(element: HTMLElement, callback: SwipeCallback, options?: SwipeOptions) {
		this.element = element;
		this.callback = callback;
		this.threshold = options?.threshold ?? DEFAULT_SWIPE_THRESHOLD;
		this.restraint = options?.restraint ?? DEFAULT_SWIPE_RESTRAINT;
		this.timeout = options?.timeout ?? DEFAULT_SWIPE_TIMEOUT;

		this.handlePointerDown = (e: PointerEvent): void => {
			this.startX = e.clientX;
			this.startY = e.clientY;
			this.startTime = Date.now();
		};

		this.handlePointerUp = (e: PointerEvent): void => {
			const elapsed = Date.now() - this.startTime;
			if (elapsed > this.timeout) return;

			const dx = e.clientX - this.startX;
			const dy = e.clientY - this.startY;
			const absDx = Math.abs(dx);
			const absDy = Math.abs(dy);

			if (absDx >= this.threshold && absDy <= this.restraint) {
				// Horizontal swipe
				this.callback(dx > 0 ? "right" : "left");
			} else if (absDy >= this.threshold && absDx <= this.restraint) {
				// Vertical swipe
				this.callback(dy > 0 ? "down" : "up");
			}
			// If neither axis passes threshold or both exceed restraint, no swipe detected
		};

		this.element.addEventListener("pointerdown", this.handlePointerDown);
		this.element.addEventListener("pointerup", this.handlePointerUp);
	}

	destroy(): void {
		this.element.removeEventListener("pointerdown", this.handlePointerDown);
		this.element.removeEventListener("pointerup", this.handlePointerUp);
	}
}

// === LongPressDetector ===

export class LongPressDetector {
	private readonly element: HTMLElement;
	private readonly callback: LongPressCallback;
	private readonly duration: number;

	private timer: ReturnType<typeof setTimeout> | null = null;
	private startX = 0;
	private startY = 0;

	private readonly handlePointerDown: (e: PointerEvent) => void;
	private readonly handlePointerMove: (e: PointerEvent) => void;
	private readonly handlePointerUp: () => void;
	private readonly handleContextMenu: (e: Event) => void;

	constructor(element: HTMLElement, callback: LongPressCallback, options?: LongPressOptions) {
		this.element = element;
		this.callback = callback;
		this.duration = options?.duration ?? DEFAULT_LONG_PRESS_DURATION;

		this.handlePointerDown = (e: PointerEvent): void => {
			this.startX = e.clientX;
			this.startY = e.clientY;
			this.element.classList.add(PRESSING_CLASS);

			this.timer = setTimeout(() => {
				this.triggerHaptic();
				this.callback(this.element, e);
				this.cleanup();
			}, this.duration);
		};

		this.handlePointerMove = (e: PointerEvent): void => {
			if (this.timer === null) return;

			const dx = Math.abs(e.clientX - this.startX);
			const dy = Math.abs(e.clientY - this.startY);

			if (dx > LONG_PRESS_MOVE_TOLERANCE || dy > LONG_PRESS_MOVE_TOLERANCE) {
				this.cancelTimer();
			}
		};

		this.handlePointerUp = (): void => {
			this.cancelTimer();
		};

		this.handleContextMenu = (e: Event): void => {
			e.preventDefault();
		};

		this.element.addEventListener("pointerdown", this.handlePointerDown);
		this.element.addEventListener("pointermove", this.handlePointerMove);
		this.element.addEventListener("pointerup", this.handlePointerUp);
		this.element.addEventListener("pointercancel", this.handlePointerUp);
		this.element.addEventListener("contextmenu", this.handleContextMenu);
	}

	destroy(): void {
		this.cancelTimer();
		this.element.removeEventListener("pointerdown", this.handlePointerDown);
		this.element.removeEventListener("pointermove", this.handlePointerMove);
		this.element.removeEventListener("pointerup", this.handlePointerUp);
		this.element.removeEventListener("pointercancel", this.handlePointerUp);
		this.element.removeEventListener("contextmenu", this.handleContextMenu);
	}

	private cancelTimer(): void {
		if (this.timer !== null) {
			clearTimeout(this.timer);
			this.timer = null;
		}
		this.element.classList.remove(PRESSING_CLASS);
	}

	private cleanup(): void {
		this.timer = null;
		this.element.classList.remove(PRESSING_CLASS);
	}

	private triggerHaptic(): void {
		if (typeof navigator !== "undefined" && "vibrate" in navigator) {
			navigator.vibrate(HAPTIC_DURATION);
		}
	}
}

// === Helper functions ===

/**
 * Convenience function: creates a SwipeDetector and returns a cleanup function.
 */
export function attachSwipe(
	element: HTMLElement,
	callback: SwipeCallback,
	options?: SwipeOptions,
): () => void {
	const detector = new SwipeDetector(element, callback, options);
	return () => detector.destroy();
}

/**
 * Convenience function: creates a LongPressDetector and returns a cleanup function.
 */
export function attachLongPress(
	element: HTMLElement,
	callback: LongPressCallback,
	options?: LongPressOptions,
): () => void {
	const detector = new LongPressDetector(element, callback, options);
	return () => detector.destroy();
}
