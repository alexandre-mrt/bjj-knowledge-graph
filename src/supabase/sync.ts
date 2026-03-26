import { getSupabaseClient } from "./client";

export interface LearnedTechnique {
	readonly id: string;
	readonly userId: string;
	readonly techniqueId: string;
	readonly confidenceLevel: number;
	readonly learnedAt: string;
	readonly notes: string | null;
}

export interface LearningGoal {
	readonly id: string;
	readonly userId: string;
	readonly positionId: string;
	readonly targetDate: string | null;
	readonly completed: boolean;
	readonly createdAt: string;
}

interface LearnedTechniqueRow {
	readonly id: string;
	readonly user_id: string;
	readonly technique_id: string;
	readonly confidence_level: number;
	readonly learned_at: string;
	readonly notes: string | null;
}

interface LearningGoalRow {
	readonly id: string;
	readonly user_id: string;
	readonly position_id: string;
	readonly target_date: string | null;
	readonly completed: boolean;
	readonly created_at: string;
}

interface LocalLearnedTechnique {
	readonly techniqueId: string;
	readonly confidenceLevel?: number;
	readonly notes?: string;
}

function mapTechniqueRow(row: LearnedTechniqueRow): LearnedTechnique {
	return {
		id: row.id,
		userId: row.user_id,
		techniqueId: row.technique_id,
		confidenceLevel: row.confidence_level,
		learnedAt: row.learned_at,
		notes: row.notes,
	};
}

function mapGoalRow(row: LearningGoalRow): LearningGoal {
	return {
		id: row.id,
		userId: row.user_id,
		positionId: row.position_id,
		targetDate: row.target_date,
		completed: row.completed,
		createdAt: row.created_at,
	};
}

export async function syncLearnedTechniques(
	localData: ReadonlyArray<LocalLearnedTechnique>,
): Promise<ReadonlyArray<LearnedTechnique> | null> {
	const client = getSupabaseClient();
	if (!client) return null;

	const {
		data: { user },
	} = await client.auth.getUser();
	if (!user) return null;

	const upsertRows = localData.map((item) => ({
		user_id: user.id,
		technique_id: item.techniqueId,
		confidence_level: item.confidenceLevel ?? 1,
		notes: item.notes ?? null,
	}));

	if (upsertRows.length > 0) {
		const { error } = await client
			.from("learned_techniques")
			.upsert(upsertRows, { onConflict: "user_id,technique_id" });

		if (error) {
			console.error("Failed to sync learned techniques:", error.message);
			return null;
		}
	}

	return fetchLearnedTechniques();
}

export async function fetchLearnedTechniques(): Promise<ReadonlyArray<LearnedTechnique> | null> {
	const client = getSupabaseClient();
	if (!client) return null;

	const {
		data: { user },
	} = await client.auth.getUser();
	if (!user) return null;

	const { data, error } = await client
		.from("learned_techniques")
		.select("*")
		.eq("user_id", user.id)
		.order("learned_at", { ascending: false });

	if (error) {
		console.error("Failed to fetch learned techniques:", error.message);
		return null;
	}

	return (data as ReadonlyArray<LearnedTechniqueRow>).map(mapTechniqueRow);
}

export async function markTechniqueLearned(
	techniqueId: string,
	confidence: number,
): Promise<LearnedTechnique | null> {
	if (!techniqueId || typeof techniqueId !== "string") return null;
	const clampedConfidence = Math.max(1, Math.min(5, Math.round(confidence)));

	const client = getSupabaseClient();
	if (!client) return null;

	const {
		data: { user },
	} = await client.auth.getUser();
	if (!user) return null;

	const { data, error } = await client
		.from("learned_techniques")
		.upsert(
			{
				user_id: user.id,
				technique_id: techniqueId,
				confidence_level: clampedConfidence,
			},
			{ onConflict: "user_id,technique_id" },
		)
		.select()
		.single();

	if (error) {
		console.error("Failed to mark technique learned:", error.message);
		return null;
	}

	return mapTechniqueRow(data as LearnedTechniqueRow);
}

export async function unmarkTechniqueLearned(techniqueId: string): Promise<boolean> {
	if (!techniqueId || typeof techniqueId !== "string") return false;

	const client = getSupabaseClient();
	if (!client) return false;

	const {
		data: { user },
	} = await client.auth.getUser();
	if (!user) return false;

	const { error } = await client
		.from("learned_techniques")
		.delete()
		.eq("user_id", user.id)
		.eq("technique_id", techniqueId);

	if (error) {
		console.error("Failed to unmark technique:", error.message);
		return false;
	}

	return true;
}

export async function fetchLearningGoals(): Promise<ReadonlyArray<LearningGoal> | null> {
	const client = getSupabaseClient();
	if (!client) return null;

	const {
		data: { user },
	} = await client.auth.getUser();
	if (!user) return null;

	const { data, error } = await client
		.from("learning_goals")
		.select("*")
		.eq("user_id", user.id)
		.order("created_at", { ascending: false });

	if (error) {
		console.error("Failed to fetch learning goals:", error.message);
		return null;
	}

	return (data as ReadonlyArray<LearningGoalRow>).map(mapGoalRow);
}

export async function setLearningGoal(
	positionId: string,
	targetDate: string | null,
): Promise<LearningGoal | null> {
	const client = getSupabaseClient();
	if (!client) return null;

	const {
		data: { user },
	} = await client.auth.getUser();
	if (!user) return null;

	const { data, error } = await client
		.from("learning_goals")
		.upsert(
			{
				user_id: user.id,
				position_id: positionId,
				target_date: targetDate,
			},
			{ onConflict: "user_id,position_id" },
		)
		.select()
		.single();

	if (error) {
		console.error("Failed to set learning goal:", error.message);
		return null;
	}

	return mapGoalRow(data as LearningGoalRow);
}
