import type { GraphData, PositionCategory, TechniqueType } from "../types";
import type { ExperienceLevel, LearnedEntry } from "./learning-store";
import { getAllPrerequisites, getDifficultyOrder, getPrerequisites } from "./prerequisites";

export interface ProgressEntry {
	readonly label: string;
	readonly total: number;
	readonly learned: number;
	readonly percent: number;
}

export interface Suggestion {
	readonly techniqueId: string;
	readonly techniqueName: string;
	readonly positionName: string;
	readonly positionId: string;
	readonly reason: string;
	readonly priority: number;
}

const DEFAULT_SUGGESTION_LIMIT = 5;

const EXPERIENCE_DIFFICULTY_MAP: Readonly<Record<ExperienceLevel, readonly string[]>> = {
	beginner: ["beginner"],
	intermediate: ["beginner", "intermediate"],
	advanced: ["beginner", "intermediate", "advanced"],
	expert: ["beginner", "intermediate", "advanced"],
};

export function getProgressByCategory(
	data: GraphData,
	learnedSet: Map<string, LearnedEntry>,
): readonly ProgressEntry[] {
	const categories = new Map<PositionCategory, { total: number; learned: number }>();

	for (const tech of data.techniques) {
		const pos = data.positions.find((p) => p.id === tech.fromPosition);
		if (!pos) continue;
		const cat = pos.category;
		const entry = categories.get(cat) ?? { total: 0, learned: 0 };
		entry.total += 1;
		if (learnedSet.has(tech.id)) {
			entry.learned += 1;
		}
		categories.set(cat, entry);
	}

	return Array.from(categories.entries()).map(([cat, { total, learned }]) => ({
		label: cat,
		total,
		learned,
		percent: total > 0 ? Math.round((learned / total) * 100) : 0,
	}));
}

export function getProgressByType(
	data: GraphData,
	learnedSet: Map<string, LearnedEntry>,
): readonly ProgressEntry[] {
	const types = new Map<TechniqueType, { total: number; learned: number }>();

	for (const tech of data.techniques) {
		const entry = types.get(tech.type) ?? { total: 0, learned: 0 };
		entry.total += 1;
		if (learnedSet.has(tech.id)) {
			entry.learned += 1;
		}
		types.set(tech.type, entry);
	}

	return Array.from(types.entries()).map(([type, { total, learned }]) => ({
		label: type,
		total,
		learned,
		percent: total > 0 ? Math.round((learned / total) * 100) : 0,
	}));
}

export function getSuggestions(
	data: GraphData,
	learnedSet: Map<string, LearnedEntry>,
	experienceLevel: ExperienceLevel,
	limit: number = DEFAULT_SUGGESTION_LIMIT,
): readonly Suggestion[] {
	const unlearnedTechs = data.techniques.filter((t) => !learnedSet.has(t.id));
	if (unlearnedTechs.length === 0) return [];

	const allowedDifficulties = EXPERIENCE_DIFFICULTY_MAP[experienceLevel];
	const positionMap = new Map(data.positions.map((p) => [p.id, p]));
	const learnedPositions = new Set<string>();
	const learnedCategories = new Set<PositionCategory>();

	for (const tech of data.techniques) {
		if (learnedSet.has(tech.id)) {
			learnedPositions.add(tech.fromPosition);
			const pos = positionMap.get(tech.fromPosition);
			if (pos) learnedCategories.add(pos.category);
		}
	}

	const suggestions: Suggestion[] = [];

	for (const tech of unlearnedTechs) {
		const pos = positionMap.get(tech.fromPosition);
		if (!pos) continue;

		const suggestion = scoreTechnique(
			tech.id,
			tech.name,
			tech.fromPosition,
			pos.name,
			pos.category,
			tech.difficulty,
			learnedPositions,
			learnedCategories,
			allowedDifficulties,
		);

		if (suggestion) {
			suggestions.push(suggestion);
		}
	}

	return suggestions.sort((a, b) => a.priority - b.priority).slice(0, limit);
}

function scoreTechnique(
	techId: string,
	techName: string,
	positionId: string,
	positionName: string,
	category: PositionCategory,
	difficulty: string | undefined,
	learnedPositions: ReadonlySet<string>,
	learnedCategories: ReadonlySet<PositionCategory>,
	allowedDifficulties: readonly string[],
): Suggestion | null {
	const prereqs = getPrerequisites(positionId);
	const allPrereqs = getAllPrerequisites();
	const isEasyEnough = !difficulty || allowedDifficulties.includes(difficulty);

	// Priority 1: Prerequisites of positions where user has learned techniques
	// (unlocking new positions)
	const dependentPositions = findDependentPositions(positionId, allPrereqs);
	const unlocksLearned = dependentPositions.some((dep) => learnedPositions.has(dep));
	if (unlocksLearned && isEasyEnough) {
		const depId = dependentPositions.find((d) => learnedPositions.has(d)) ?? "";
		const depLabel = depId.replace(/_/g, " ");
		return buildSuggestion(
			techId,
			techName,
			positionId,
			positionName,
			1,
			`unlocks ${depLabel} attacks`,
		);
	}

	// Priority 2: Easy techniques in positions where user already has some learned
	if (learnedPositions.has(positionId) && isEasyEnough) {
		return buildSuggestion(
			techId,
			techName,
			positionId,
			positionName,
			2,
			"expand your knowledge here",
		);
	}

	// Priority 3: Techniques in new categories user hasn't explored
	if (!learnedCategories.has(category) && isEasyEnough) {
		return buildSuggestion(
			techId,
			techName,
			positionId,
			positionName,
			3,
			`explore ${category} positions`,
		);
	}

	// Priority 4: Advanced techniques in positions with high coverage
	if (learnedPositions.has(positionId) && !isEasyEnough) {
		return buildSuggestion(techId, techName, positionId, positionName, 4, "deepen your mastery");
	}

	// Priority 5: Difficulty-appropriate but in new positions with met prereqs
	const prereqsMet = prereqs.length === 0 || prereqs.every((p) => learnedPositions.has(p));
	if (prereqsMet && isEasyEnough) {
		return buildSuggestion(techId, techName, positionId, positionName, 5, "natural next step");
	}

	return null;
}

function buildSuggestion(
	techniqueId: string,
	techniqueName: string,
	positionId: string,
	positionName: string,
	priority: number,
	reason: string,
): Suggestion {
	return { techniqueId, techniqueName, positionName, positionId, reason, priority };
}

/**
 * Find positions that list the given positionId as a prerequisite.
 * i.e. "what positions does learning this position unlock?"
 */
function findDependentPositions(
	positionId: string,
	allPrereqs: Readonly<Record<string, readonly string[]>>,
): readonly string[] {
	return Object.entries(allPrereqs)
		.filter(([_, prereqs]) => prereqs.includes(positionId))
		.map(([depId]) => depId);
}
