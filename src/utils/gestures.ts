// === Types ===

export interface SwipeEvent {
	readonly direction: "left" | "right" | "up" | "down";
	readonly distance: number;
	readonly velocity: number;
	readonly startX: number;
	readonly startY: number;
	readonly endX: number;
	readonly endY: number;
}

export interface GestureOptions {
	readonly minDistance?: number;
	readonly maxTime?: number;
	readonly preventScroll?: boolean;
}

export interface LongPressEvent {
	readonly x: number;
	readonly y: number;
	readonly target: HTMLElement;
}

// === Constants ===

const DEFAULT_MIN_DISTANCE = 50;
const DEFAULT_MAX_TIME = 300;
const DEFAULT_LONG_PRESS_DURATION = 500;
const MOVEMENT_CANCEL_THRESHOLD = 10;

// === Swipe detection ===

export function onSwipe(
	element: HTMLElement,
	callback: (event: SwipeEvent) => void,
	options?: GestureOptions,
): () => void {
	const minDistance = options?.minDistance ?? DEFAULT_MIN_DISTANCE;
	const maxTime = options?.maxTime ?? DEFAULT_MAX_TIME;
	const preventScroll = options?.preventScroll ?? false;

	let startX = 0;
	let startY = 0;
	let startTime = 0;
	let activePointerId: number | null = null;
	let originalTouchAction = "";

	function handlePointerDown(e: PointerEvent): void {
		// Ignore multi-touch: only track the first pointer
		if (activePointerId !== null) return;

		activePointerId = e.pointerId;
		startX = e.clientX;
		startY = e.clientY;
		startTime = Date.now();

		if (preventScroll) {
			originalTouchAction = element.style.touchAction;
			element.style.touchAction = "none";
		}

		element.setPointerCapture(e.pointerId);
	}

	function handlePointerMove(e: PointerEvent): void {
		if (e.pointerId !== activePointerId) return;
		// Pointer move is tracked implicitly via start/end positions
		// No per-frame work needed since we only care about start and end
	}

	function handlePointerUp(e: PointerEvent): void {
		if (e.pointerId !== activePointerId) return;

		const endX = e.clientX;
		const endY = e.clientY;
		const elapsed = Date.now() - startTime;

		activePointerId = null;

		if (preventScroll) {
			element.style.touchAction = originalTouchAction;
		}

		// Reject if gesture took too long
		if (elapsed > maxTime) return;

		const deltaX = endX - startX;
		const deltaY = endY - startY;
		const absX = Math.abs(deltaX);
		const absY = Math.abs(deltaY);

		// Use the dominant axis distance
		const distance = Math.max(absX, absY);

		// Reject if distance too small
		if (distance < minDistance) return;

		const velocity = distance / elapsed;

		// Determine direction based on dominant axis
		let direction: SwipeEvent["direction"];
		if (absX >= absY) {
			direction = deltaX > 0 ? "right" : "left";
		} else {
			direction = deltaY > 0 ? "down" : "up";
		}

		callback({
			direction,
			distance,
			velocity,
			startX,
			startY,
			endX,
			endY,
		});
	}

	function handlePointerCancel(e: PointerEvent): void {
		if (e.pointerId !== activePointerId) return;
		activePointerId = null;

		if (preventScroll) {
			element.style.touchAction = originalTouchAction;
		}
	}

	element.addEventListener("pointerdown", handlePointerDown);
	element.addEventListener("pointermove", handlePointerMove);
	element.addEventListener("pointerup", handlePointerUp);
	element.addEventListener("pointercancel", handlePointerCancel);

	return () => {
		element.removeEventListener("pointerdown", handlePointerDown);
		element.removeEventListener("pointermove", handlePointerMove);
		element.removeEventListener("pointerup", handlePointerUp);
		element.removeEventListener("pointercancel", handlePointerCancel);

		if (preventScroll) {
			element.style.touchAction = originalTouchAction;
		}
	};
}

// === Long press detection ===

export function onLongPress(
	element: HTMLElement,
	callback: (event: LongPressEvent) => void,
	duration?: number,
): () => void {
	const holdDuration = duration ?? DEFAULT_LONG_PRESS_DURATION;

	let timerId: ReturnType<typeof setTimeout> | null = null;
	let startX = 0;
	let startY = 0;
	let activePointerId: number | null = null;

	function clearTimer(): void {
		if (timerId !== null) {
			clearTimeout(timerId);
			timerId = null;
		}
	}

	function handlePointerDown(e: PointerEvent): void {
		// Ignore multi-touch
		if (activePointerId !== null) return;

		activePointerId = e.pointerId;
		startX = e.clientX;
		startY = e.clientY;

		const target = e.target as HTMLElement;

		timerId = setTimeout(() => {
			timerId = null;
			callback({ x: startX, y: startY, target });
		}, holdDuration);
	}

	function handlePointerMove(e: PointerEvent): void {
		if (e.pointerId !== activePointerId) return;

		// Cancel if the pointer moved too far (finger drift)
		const deltaX = Math.abs(e.clientX - startX);
		const deltaY = Math.abs(e.clientY - startY);

		if (deltaX > MOVEMENT_CANCEL_THRESHOLD || deltaY > MOVEMENT_CANCEL_THRESHOLD) {
			clearTimer();
		}
	}

	function handlePointerUp(e: PointerEvent): void {
		if (e.pointerId !== activePointerId) return;
		activePointerId = null;
		clearTimer();
	}

	function handlePointerCancel(e: PointerEvent): void {
		if (e.pointerId !== activePointerId) return;
		activePointerId = null;
		clearTimer();
	}

	element.addEventListener("pointerdown", handlePointerDown);
	element.addEventListener("pointermove", handlePointerMove);
	element.addEventListener("pointerup", handlePointerUp);
	element.addEventListener("pointercancel", handlePointerCancel);

	return () => {
		clearTimer();
		element.removeEventListener("pointerdown", handlePointerDown);
		element.removeEventListener("pointermove", handlePointerMove);
		element.removeEventListener("pointerup", handlePointerUp);
		element.removeEventListener("pointercancel", handlePointerCancel);
	};
}
