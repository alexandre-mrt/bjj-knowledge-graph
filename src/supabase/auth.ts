import type { AuthChangeEvent, Session, Subscription, User } from "@supabase/supabase-js";
import { getSupabaseClient } from "./client";

export interface AuthResult {
	success: boolean;
	user?: User | null;
	error?: string;
}

export async function signInWithGithub(): Promise<AuthResult> {
	const client = getSupabaseClient();
	if (!client) return { success: false, error: "Supabase not configured" };

	const { error } = await client.auth.signInWithOAuth({ provider: "github" });
	if (error) return { success: false, error: error.message };

	// OAuth redirects the browser, so we won't reach here in normal flow
	return { success: true };
}

export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
	const client = getSupabaseClient();
	if (!client) return { success: false, error: "Supabase not configured" };

	const { data, error } = await client.auth.signInWithPassword({ email, password });
	if (error) return { success: false, error: error.message };

	return { success: true, user: data.user };
}

export async function signUp(email: string, password: string): Promise<AuthResult> {
	const client = getSupabaseClient();
	if (!client) return { success: false, error: "Supabase not configured" };

	const { data, error } = await client.auth.signUp({ email, password });
	if (error) return { success: false, error: error.message };

	return { success: true, user: data.user };
}

export async function signOut(): Promise<AuthResult> {
	const client = getSupabaseClient();
	if (!client) return { success: false, error: "Supabase not configured" };

	const { error } = await client.auth.signOut();
	if (error) return { success: false, error: error.message };

	return { success: true };
}

export async function getCurrentUser(): Promise<User | null> {
	const client = getSupabaseClient();
	if (!client) return null;

	const {
		data: { user },
	} = await client.auth.getUser();
	return user;
}

export function onAuthStateChange(
	callback: (event: AuthChangeEvent, session: Session | null) => void,
): Subscription | null {
	const client = getSupabaseClient();
	if (!client) return null;

	const {
		data: { subscription },
	} = client.auth.onAuthStateChange(callback);
	return subscription;
}
