import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
	root: "src",
	publicDir: "../data",
	build: {
		outDir: "../dist",
		emptyOutDir: true,
	},
	server: {
		open: false,
	},
	plugins: [
		VitePWA({
			strategies: "generateSW",
			registerType: "autoUpdate",
			injectRegister: false,
			manifest: false,
			includeAssets: [
				"icons/icon-192.svg",
				"icons/icon-512.svg",
				"positions.json",
				"techniques-common.json",
				"techniques-gi.json",
				"techniques-nogi.json",
				"transitions.json",
			],
			workbox: {
				globPatterns: ["**/*.{js,css,html,svg,json}"],
				cleanupOutdatedCaches: true,
				clientsClaim: true,
				skipWaiting: true,
				runtimeCaching: [
					{
						urlPattern: /\.json$/,
						handler: "CacheFirst",
						options: {
							cacheName: "bjj-data-v1",
							expiration: {
								maxEntries: 10,
								maxAgeSeconds: 60 * 60 * 24 * 30,
							},
						},
					},
					{
						urlPattern: /\.(js|css|html)$/,
						handler: "NetworkFirst",
						options: {
							cacheName: "bjj-app-shell",
							expiration: {
								maxAgeSeconds: 60 * 60 * 24 * 7,
							},
						},
					},
					{
						urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/,
						handler: "StaleWhileRevalidate",
						options: {
							cacheName: "google-fonts",
							expiration: {
								maxEntries: 20,
								maxAgeSeconds: 60 * 60 * 24 * 365,
							},
						},
					},
				],
			},
		}),
	],
});
