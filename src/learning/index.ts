export {
	getProgressByCategory,
	getProgressByType,
	getSuggestions,
} from "./learning-engine";
export type { ProgressEntry, Suggestion } from "./learning-engine";

export {
	getConfidence,
	getExperienceLevel,
	getLearnedTechniques,
	isLearned,
	markLearned,
	onChange,
	setExperienceLevel,
	unmarkLearned,
} from "./learning-store";
export type { ExperienceLevel, LearnedEntry } from "./learning-store";

export { getDifficultyOrder, getPrerequisites } from "./prerequisites";
