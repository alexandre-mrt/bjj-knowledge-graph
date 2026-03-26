import type { Position } from "../data-loader";

export function openSidebar(position: Position): void {
	const sidebar = document.getElementById("sidebar");
	const content = document.getElementById("sidebar-content");
	if (!sidebar || !content) return;

	content.innerHTML = `
		<h2>${position.name}</h2>
		<p>${position.description ?? "No description available."}</p>
		<p><strong>Category:</strong> ${position.category}</p>
		<p><strong>Gi:</strong> ${position.gi ? "Yes" : "No"} | <strong>No-Gi:</strong> ${position.noGi ? "Yes" : "No"}</p>
	`;

	sidebar.classList.remove("hidden");
}

export function closeSidebar(): void {
	const sidebar = document.getElementById("sidebar");
	if (!sidebar) return;
	sidebar.classList.add("hidden");
}
