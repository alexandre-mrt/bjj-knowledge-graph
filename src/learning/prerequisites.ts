/**
 * Position prerequisites: which positions should be learned before others.
 * Key = position ID, Value = array of prerequisite position IDs.
 */
const POSITION_PREREQUISITES: Readonly<Record<string, readonly string[]>> = {
	// Standing progression
	clinch: ["standing_neutral"],
	single_leg: ["clinch"],
	double_leg: ["clinch"],
	over_under_clinch: ["clinch"],
	double_underhooks: ["clinch"],
	collar_tie: ["clinch"],
	russian_tie: ["clinch"],
	body_lock_standing: ["clinch"],
	front_headlock_standing: ["clinch"],
	back_clinch: ["clinch"],

	// Mount progression
	high_mount: ["mount"],
	s_mount: ["mount", "high_mount"],

	// Side control family
	north_south: ["side_control"],
	knee_on_belly: ["side_control"],
	crucifix: ["side_control"],

	// Back control
	back_control_body_triangle: ["back_control_hooks"],

	// Top positions
	top_turtle: ["side_control"],
	top_half_guard: ["side_control"],
	top_closed_guard: ["closed_guard"],
	headquarters: ["top_half_guard"],

	// Open guard progression (closed guard is the foundation)
	open_guard: ["closed_guard"],
	butterfly_guard: ["open_guard"],
	de_la_riva: ["open_guard"],
	reverse_de_la_riva: ["de_la_riva"],
	spider_guard: ["open_guard"],
	lasso_guard: ["spider_guard"],
	x_guard: ["butterfly_guard"],
	single_leg_x: ["x_guard"],
	k_guard: ["single_leg_x"],

	// Half guard family
	half_guard: ["closed_guard"],
	deep_half: ["half_guard"],
	z_guard: ["half_guard"],

	// Specialty guards
	worm_guard: ["de_la_riva"],
	rubber_guard: ["closed_guard"],

	// Leg lock positions
	fifty_fifty: ["open_guard"],
	inside_sankaku: ["standard_ashi"],
	outside_ashi: ["standard_ashi"],
	standard_ashi: ["single_leg_x"],
	saddle: ["inside_sankaku"],

	// Other
	truck: ["back_control_hooks"],
	bottom_turtle: ["side_control"],
	guard_pull_transition: ["standing_neutral"],
};

/**
 * Difficulty ordering for techniques — beginner techniques should be learned first.
 */
const DIFFICULTY_ORDER: readonly string[] = ["beginner", "intermediate", "advanced"];

export function getPrerequisites(positionId: string): readonly string[] {
	return POSITION_PREREQUISITES[positionId] ?? [];
}

export function getDifficultyOrder(): readonly string[] {
	return DIFFICULTY_ORDER;
}

export function getAllPrerequisites(): Readonly<Record<string, readonly string[]>> {
	return POSITION_PREREQUISITES;
}
