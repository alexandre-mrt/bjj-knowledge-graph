import type { NotesStore, TechniqueNote } from "../types";

const STORAGE_KEY = "bjj-kg-notes";

function loadNotes(): NotesStore {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return {};
		return JSON.parse(raw) as NotesStore;
	} catch {
		return {};
	}
}

function saveNotes(notes: NotesStore): void {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

export function getNote(techniqueId: string): TechniqueNote | null {
	const notes = loadNotes();
	return notes[techniqueId] ?? null;
}

export function setNote(techniqueId: string, text: string): void {
	const notes = loadNotes();
	if (text.trim() === "") {
		delete notes[techniqueId];
	} else {
		notes[techniqueId] = { text: text.trim(), timestamp: Date.now() };
	}
	saveNotes(notes);
}

export function deleteNote(techniqueId: string): void {
	const notes = loadNotes();
	delete notes[techniqueId];
	saveNotes(notes);
}

export function renderNoteEditor(container: HTMLElement, techniqueId: string): void {
	const note = getNote(techniqueId);

	let html = "";

	if (note) {
		const date = new Date(note.timestamp).toLocaleDateString("en-US", {
			month: "short",
			day: "numeric",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
		html += `
			<div class="note-display" data-note-display="${techniqueId}">
				<p class="note-text">${escapeHtml(note.text)}</p>
				<span class="note-timestamp">${date}</span>
				<div class="note-actions">
					<button class="note-edit-btn" data-note-edit="${techniqueId}">Edit</button>
					<button class="note-delete-btn" data-note-delete="${techniqueId}">Delete</button>
				</div>
			</div>
		`;
	}

	html += `
		<div class="note-editor ${note ? "hidden" : ""}" data-note-editor="${techniqueId}">
			<textarea class="note-textarea" data-note-textarea="${techniqueId}" placeholder="Add a personal note...">${note ? escapeHtml(note.text) : ""}</textarea>
			<button class="note-save-btn" data-note-save="${techniqueId}">Save note</button>
		</div>
		${!note ? `<button class="note-add-btn" data-note-add="${techniqueId}">Add note</button>` : ""}
	`;

	container.innerHTML = html;

	// Attach handlers
	const addBtn = container.querySelector<HTMLElement>(`[data-note-add="${techniqueId}"]`);
	const saveBtn = container.querySelector<HTMLElement>(`[data-note-save="${techniqueId}"]`);
	const editBtn = container.querySelector<HTMLElement>(`[data-note-edit="${techniqueId}"]`);
	const deleteBtn = container.querySelector<HTMLElement>(`[data-note-delete="${techniqueId}"]`);
	const textarea = container.querySelector<HTMLTextAreaElement>(
		`[data-note-textarea="${techniqueId}"]`,
	);
	const editor = container.querySelector<HTMLElement>(`[data-note-editor="${techniqueId}"]`);

	if (addBtn && editor) {
		addBtn.addEventListener("click", (e) => {
			e.stopPropagation();
			addBtn.classList.add("hidden");
			editor.classList.remove("hidden");
			textarea?.focus();
		});
	}

	if (saveBtn && textarea) {
		saveBtn.addEventListener("click", (e) => {
			e.stopPropagation();
			setNote(techniqueId, textarea.value);
			updateNoteBadge(container, techniqueId, textarea.value.trim() !== "");
			renderNoteEditor(container, techniqueId);
		});
	}

	// Auto-save on blur
	if (textarea) {
		textarea.addEventListener("blur", () => {
			if (textarea.value.trim()) {
				setNote(techniqueId, textarea.value);
			}
		});
		textarea.addEventListener("click", (e) => e.stopPropagation());
	}

	if (editBtn && editor) {
		editBtn.addEventListener("click", (e) => {
			e.stopPropagation();
			const display = container.querySelector<HTMLElement>(`[data-note-display="${techniqueId}"]`);
			if (display) display.classList.add("hidden");
			editor.classList.remove("hidden");
			textarea?.focus();
		});
	}

	if (deleteBtn) {
		deleteBtn.addEventListener("click", (e) => {
			e.stopPropagation();
			deleteNote(techniqueId);
			updateNoteBadge(container, techniqueId, false);
			renderNoteEditor(container, techniqueId);
		});
	}
}

function updateNoteBadge(container: HTMLElement, techniqueId: string, hasNote: boolean): void {
	const card = container.closest<HTMLElement>(`[data-technique-id="${techniqueId}"]`);
	if (!card) return;
	const header = card.querySelector(".technique-header");
	if (!header) return;
	const existing = header.querySelector(".note-badge");
	if (hasNote && !existing) {
		const badge = document.createElement("span");
		badge.className = "note-badge";
		badge.title = "Has notes";
		badge.innerHTML = "&#128221;";
		header.appendChild(badge);
	} else if (!hasNote && existing) {
		existing.remove();
	}
}

function escapeHtml(s: string): string {
	const div = document.createElement("div");
	div.textContent = s;
	return div.innerHTML;
}
