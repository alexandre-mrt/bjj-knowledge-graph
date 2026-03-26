import {
	type AuthResult,
	getCurrentUser,
	onAuthStateChange,
	signInWithEmail,
	signInWithGithub,
	signOut,
	signUp,
} from "../supabase/auth";
import { isSupabaseConfigured } from "../supabase/client";
import { type SyncStatus, getSyncStatus, onSyncStatusChange } from "../supabase/sync-manager";

const SYNC_ICONS: Record<SyncStatus, string> = {
	idle: "",
	syncing: "",
	error: "",
	offline: "",
};

const SYNC_CLASSES: Record<SyncStatus, string> = {
	idle: "sync-idle",
	syncing: "sync-syncing",
	error: "sync-error",
	offline: "sync-offline",
};

function createAuthButton(): HTMLButtonElement {
	const btn = document.createElement("button");
	btn.className = "auth-btn";
	btn.type = "button";
	btn.textContent = "Sign In";
	return btn;
}

function createSyncIndicator(): HTMLSpanElement {
	const span = document.createElement("span");
	span.className = "sync-indicator hidden";
	return span;
}

function createUserInfo(email: string): HTMLDivElement {
	const div = document.createElement("div");
	div.className = "auth-user-info";

	const initial = email.charAt(0).toUpperCase();
	div.innerHTML = `
		<span class="auth-avatar">${initial}</span>
		<button class="auth-btn auth-signout-btn" type="button">Sign Out</button>
	`;
	return div;
}

function buildModalHtml(): string {
	return `
		<div class="auth-modal-backdrop"></div>
		<div class="auth-modal-content">
			<button class="auth-modal-close" type="button">&times;</button>
			<h3 class="auth-modal-title">Sign In</h3>

			<button class="auth-github-btn" type="button">
				Continue with GitHub
			</button>

			<div class="auth-divider">
				<span>or use email</span>
			</div>

			<form class="auth-email-form">
				<input
					class="auth-input"
					type="email"
					name="email"
					placeholder="Email"
					required
					autocomplete="email"
				/>
				<input
					class="auth-input"
					type="password"
					name="password"
					placeholder="Password"
					required
					autocomplete="current-password"
					minlength="6"
				/>
				<div class="auth-error hidden" data-auth-error></div>
				<button class="auth-submit-btn" type="submit">Sign In</button>
			</form>

			<p class="auth-switch-text">
				Don't have an account?
				<button class="auth-switch-btn" type="button" data-auth-mode="signup">
					Sign Up
				</button>
			</p>
		</div>
	`;
}

function showModal(container: HTMLElement): void {
	const existing = container.querySelector(".auth-modal");
	if (existing) existing.remove();

	const modal = document.createElement("div");
	modal.className = "auth-modal";
	modal.innerHTML = buildModalHtml();

	container.appendChild(modal);

	let isSignUp = false;

	const closeBtn = modal.querySelector<HTMLButtonElement>(".auth-modal-close");
	const backdrop = modal.querySelector<HTMLElement>(".auth-modal-backdrop");
	const githubBtn = modal.querySelector<HTMLButtonElement>(".auth-github-btn");
	const form = modal.querySelector<HTMLFormElement>(".auth-email-form");
	const submitBtn = modal.querySelector<HTMLButtonElement>(".auth-submit-btn");
	const switchBtn = modal.querySelector<HTMLButtonElement>(".auth-switch-btn");
	const errorEl = modal.querySelector<HTMLElement>("[data-auth-error]");
	const titleEl = modal.querySelector<HTMLElement>(".auth-modal-title");

	const close = () => modal.remove();

	closeBtn?.addEventListener("click", close);
	backdrop?.addEventListener("click", close);

	githubBtn?.addEventListener("click", () => {
		signInWithGithub();
	});

	switchBtn?.addEventListener("click", () => {
		isSignUp = !isSignUp;
		if (titleEl) titleEl.textContent = isSignUp ? "Sign Up" : "Sign In";
		if (submitBtn) submitBtn.textContent = isSignUp ? "Sign Up" : "Sign In";
		if (switchBtn) {
			switchBtn.textContent = isSignUp ? "Sign In" : "Sign Up";
		}
		const switchText = modal.querySelector(".auth-switch-text");
		if (switchText) {
			const textNode = switchText.firstChild;
			if (textNode) {
				textNode.textContent = isSignUp ? "Already have an account? " : "Don't have an account? ";
			}
		}
		if (errorEl) errorEl.classList.add("hidden");
	});

	form?.addEventListener("submit", async (e) => {
		e.preventDefault();
		if (errorEl) errorEl.classList.add("hidden");

		const formData = new FormData(form);
		const email = formData.get("email") as string;
		const password = formData.get("password") as string;

		if (!email || !password) return;

		if (submitBtn) {
			submitBtn.disabled = true;
			submitBtn.textContent = "Loading...";
		}

		const result: AuthResult = isSignUp
			? await signUp(email, password)
			: await signInWithEmail(email, password);

		if (result.success) {
			close();
		} else {
			if (errorEl) {
				errorEl.textContent = result.error ?? "Authentication failed";
				errorEl.classList.remove("hidden");
			}
		}

		if (submitBtn) {
			submitBtn.disabled = false;
			submitBtn.textContent = isSignUp ? "Sign Up" : "Sign In";
		}
	});
}

function updateSyncIndicator(indicator: HTMLSpanElement, status: SyncStatus): void {
	indicator.className = `sync-indicator ${SYNC_CLASSES[status]}`;
	indicator.textContent = SYNC_ICONS[status];
	indicator.title = `Sync: ${status}`;

	if (status === "idle") {
		indicator.classList.add("hidden");
	} else {
		indicator.classList.remove("hidden");
	}
}

export function initAuthUI(): void {
	if (!isSupabaseConfigured()) return;

	const container = document.getElementById("auth-container");
	if (!container) return;

	const wrapper = document.createElement("div");
	wrapper.className = "auth-wrapper";

	const syncIndicator = createSyncIndicator();
	const authBtn = createAuthButton();

	wrapper.appendChild(syncIndicator);
	wrapper.appendChild(authBtn);
	container.appendChild(wrapper);

	// Handle sign-in button click
	authBtn.addEventListener("click", () => {
		showModal(container);
	});

	// Track sync listener unsubscribe to prevent memory leaks
	let unsubSyncStatus: (() => void) | null = null;

	// Update UI based on auth state
	const renderLoggedIn = (email: string) => {
		if (unsubSyncStatus) {
			unsubSyncStatus();
			unsubSyncStatus = null;
		}
		wrapper.innerHTML = "";
		const userInfo = createUserInfo(email);
		const newSyncIndicator = createSyncIndicator();
		wrapper.appendChild(newSyncIndicator);
		wrapper.appendChild(userInfo);

		// Update sync indicator with current status
		updateSyncIndicator(newSyncIndicator, getSyncStatus());

		// Listen for sync changes
		unsubSyncStatus = onSyncStatusChange((status) => {
			updateSyncIndicator(newSyncIndicator, status);
		});

		const signOutBtn = userInfo.querySelector<HTMLButtonElement>(".auth-signout-btn");
		signOutBtn?.addEventListener("click", () => {
			signOut();
		});
	};

	const renderLoggedOut = () => {
		wrapper.innerHTML = "";
		const newBtn = createAuthButton();
		const newSyncIndicator = createSyncIndicator();
		newSyncIndicator.classList.add("hidden");
		wrapper.appendChild(newSyncIndicator);
		wrapper.appendChild(newBtn);
		newBtn.addEventListener("click", () => {
			showModal(container);
		});
	};

	// Listen for auth state changes
	onAuthStateChange((event, session) => {
		if (event === "SIGNED_IN" && session?.user) {
			renderLoggedIn(session.user.email ?? "User");
		} else if (event === "SIGNED_OUT") {
			renderLoggedOut();
		}
	});

	// Check initial auth state
	getCurrentUser().then((user) => {
		if (user) {
			renderLoggedIn(user.email ?? "User");
		}
	});
}
