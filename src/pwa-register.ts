import { registerSW } from "virtual:pwa-register";

/**
 * Registers the PWA service worker for offline support.
 * Uses autoUpdate strategy: new SW activates automatically on next load.
 */
export function registerPWA(): void {
	if (!("serviceWorker" in navigator)) {
		return;
	}

	const updateSW = registerSW({
		onNeedRefresh() {
			updateSW(true);
		},
		onOfflineReady() {
			console.log("BJJ KG: offline ready");
		},
		onRegisterError(error: Error) {
			console.error("SW registration failed:", error);
		},
	});
}
