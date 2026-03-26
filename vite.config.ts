import { defineConfig } from "vite";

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
});
