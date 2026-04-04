import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const THIRTY_DAYS_IN_SECONDS = 60 * 60 * 24 * 30;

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
			registerType: "autoUpdate",
			includeAssets: [
				"icons/icon-192.svg",
				"icons/icon-512.svg",
				"positions.json",
				"techniques-common.json",
				"techniques-gi.json",
				"techniques-nogi.json",
				"transitions.json",
			],
			manifest: false,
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
							cacheName: "bjj-data-cache",
							expiration: {
								maxEntries: 10,
								maxAgeSeconds: THIRTY_DAYS_IN_SECONDS,
							},
						},
					},
				],
			},
		}),
	],
});
