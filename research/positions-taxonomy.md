# BJJ Positions & Transitions Taxonomy

Comprehensive taxonomy of Brazilian Jiu-Jitsu positions and transitions for knowledge graph construction.

---

## Position Definitions

### Standing Positions

#### 1. standing_neutral
- **Name**: Standing Neutral
- **Description**: Both players standing with no grips established. Starting position of every match. Players jockey for grips, handfight, and look for entries to takedowns or guard pulls.
- **Category**: standing
- **Gi/NoGi**: universal
- **Dominance**: neutral
- **Entries**:
  - (any_position, stand_up, escape) — technical stand-up from any grounded position
  - (scramble, disengage, transition)
- **Exits**:
  - (clinch, collar_tie / underhook, transition)
  - (single_leg, level_change_shot, takedown)
  - (double_leg, level_change_shot, takedown)
  - (closed_guard, guard_pull, transition)
  - (open_guard, seated_guard_pull, transition)
  - (butterfly_guard, butterfly_guard_pull, transition)

#### 2. clinch
- **Name**: Standing Clinch
- **Description**: Standing grappling with grips established. Variations include over-under (one overhook, one underhook), double underhooks, collar tie (hand behind head), bodylock, and gi-specific collar/sleeve grips. Key control points: head position, hip proximity, arm positioning.
- **Category**: standing
- **Gi/NoGi**: universal
- **Dominance**: position_dependent (double underhooks = dominant; collar tie = neutral)
- **Entries**:
  - (standing_neutral, grip_fight, transition)
  - (scramble, stand_up_to_clinch, transition)
- **Exits**:
  - (single_leg, inside_trip_to_single, takedown)
  - (double_leg, snap_down_to_double, takedown)
  - (side_control, hip_throw / o_goshi, takedown)
  - (mount, trip_to_mount, takedown)
  - (back_control_hooks, arm_drag_to_back, takedown)
  - (top_turtle, snap_down, takedown)
  - (closed_guard, guard_pull_from_clinch, transition)
  - (standing_neutral, disengage, transition)

#### 3. single_leg
- **Name**: Single Leg Takedown Attempt
- **Description**: Attacker has hold of one of opponent's legs, typically with head on inside (or outside). Variations: high crotch, low single, running the pipe. Defender may be hopping on one foot (standing) or sprawling.
- **Category**: standing
- **Gi/NoGi**: universal
- **Dominance**: dominant (for attacker)
- **Entries**:
  - (standing_neutral, level_change_shot, takedown)
  - (clinch, inside_trip_to_single, takedown)
  - (open_guard, stand_up_single, takedown)
- **Exits**:
  - (side_control, finish_single_leg, takedown)
  - (top_half_guard, finish_to_half, takedown)
  - (back_control_hooks, go_behind, takedown)
  - (top_turtle, snap_down, takedown)
  - (standing_neutral, defender_sprawl_escape, escape)
  - (closed_guard, defender_pulls_guard, transition)
  - (single_leg_x, defender_counter_to_SLX, transition)

#### 4. double_leg
- **Name**: Double Leg Takedown Attempt
- **Description**: Attacker shoots in with level change, penetration step, grabs both legs behind the thighs. Drives forward or lifts to take opponent down. Requires speed and commitment. Countered by sprawl, guillotine, or whizzer.
- **Category**: standing
- **Gi/NoGi**: universal
- **Dominance**: dominant (for attacker)
- **Entries**:
  - (standing_neutral, level_change_shot, takedown)
  - (clinch, inside_step_double, takedown)
- **Exits**:
  - (side_control, finish_double_leg, takedown)
  - (mount, slam_to_mount, takedown)
  - (top_half_guard, finish_to_half, takedown)
  - (standing_neutral, defender_sprawl, escape)
  - (top_turtle, failed_finish_to_turtle, transition)
  - (closed_guard, defender_pulls_guard, transition)

---

### Top Positions

#### 5. mount
- **Name**: Full Mount
- **Description**: Top player sits astride opponent's torso, knees on either side of hips. One of the two most dominant positions in BJJ (4 points IBJJF). Key control: grapevines on legs, hands controlling head/arms, heavy hips. Submissions: armbar, Americana, Ezekiel choke, cross collar choke (gi), arm triangle.
- **Category**: top
- **Gi/NoGi**: universal
- **Dominance**: dominant
- **Entries**:
  - (side_control, leg_swing_to_mount, transition)
  - (knee_on_belly, slide_to_mount, transition)
  - (top_half_guard, pass_half_to_mount, pass)
  - (back_control_hooks, roll_to_mount, transition)
  - (north_south, spin_to_mount, transition)
  - (closed_guard, hip_bump_sweep, sweep) — for bottom player sweeping to mount
  - (standing_neutral, trip_to_mount, takedown)
- **Exits**:
  - (high_mount, walk_knees_up, transition)
  - (s_mount, transition_to_s_mount, transition)
  - (back_control_hooks, take_the_back, transition)
  - (side_control, opponent_escapes_to_half_then_reguard, escape)
  - (half_guard, opponent_trap_leg, escape)
  - (submission, armbar, submission)
  - (submission, americana, submission)
  - (submission, cross_collar_choke, submission)
  - (submission, ezekiel_choke, submission)
  - (submission, arm_triangle, submission)
  - (submission, mounted_triangle, submission)

#### 6. high_mount
- **Name**: High Mount
- **Description**: Variation of mount where the top player walks their knees up to the opponent's chest or shoulder level. Opponent's arms are trapped below the knees. Extremely dominant — opens up chokes, armbars, and arm triangles with limited defense available.
- **Category**: top
- **Gi/NoGi**: universal
- **Dominance**: dominant
- **Entries**:
  - (mount, walk_knees_up, transition)
  - (s_mount, settle_to_high_mount, transition)
- **Exits**:
  - (s_mount, transition_to_s_mount, transition)
  - (submission, armbar, submission)
  - (submission, arm_triangle, submission)
  - (submission, cross_collar_choke, submission)
  - (submission, mounted_triangle, submission)
  - (mount, opponent_bucks_down, escape)

#### 7. s_mount
- **Name**: S-Mount
- **Description**: From mount, one leg comes up with foot planted by opponent's head (knee pointing up), other leg stays in standard mount position. Creates an S-shape with legs. Extremely high percentage armbar position — the raised leg blocks escape and allows tremendous leverage for the armbar finish.
- **Category**: top
- **Gi/NoGi**: universal
- **Dominance**: dominant
- **Entries**:
  - (mount, step_foot_up, transition)
  - (high_mount, transition_to_s_mount, transition)
- **Exits**:
  - (submission, armbar, submission)
  - (mount, settle_back_to_mount, transition)
  - (back_control_hooks, spin_to_back, transition)

#### 8. side_control
- **Name**: Side Control / Cross Side
- **Description**: Top player lies perpendicular across opponent's torso, chest-to-chest. Control points: crossface (arm under head controlling far side), underhook on near arm, knee blocking hip, sprawled legs for base. Fundamental passing target. 3 points IBJJF (as guard pass).
- **Category**: top
- **Gi/NoGi**: universal
- **Dominance**: dominant
- **Entries**:
  - (top_closed_guard, guard_pass, pass)
  - (top_half_guard, pass_half_guard, pass)
  - (headquarters, knee_cut_pass, pass)
  - (headquarters, toreando_pass, pass)
  - (mount, opponent_escapes, escape)
  - (knee_on_belly, settle_to_side_control, transition)
  - (north_south, spin_to_side_control, transition)
  - (standing_neutral, takedown_to_side_control, takedown)
  - (double_leg, finish_to_side_control, takedown)
  - (single_leg, finish_to_side_control, takedown)
  - (scramble, win_scramble, transition)
- **Exits**:
  - (mount, leg_swing_to_mount, transition)
  - (knee_on_belly, insert_knee, transition)
  - (north_south, spin_to_north_south, transition)
  - (back_control_hooks, opponent_turns_away, transition)
  - (crucifix, step_over_arm, transition)
  - (submission, americana, submission)
  - (submission, kimura, submission)
  - (submission, arm_triangle, submission)
  - (submission, paper_cutter_choke, submission)
  - (submission, north_south_choke, submission)
  - (submission, baseball_bat_choke, submission)
  - (submission, straight_armbar, submission)
  - (half_guard, opponent_recovers_half, escape)
  - (closed_guard, opponent_recovers_guard, escape)

#### 9. north_south
- **Name**: North-South
- **Description**: Top player lies on top of opponent but rotated 180 degrees — heads pointing opposite directions. Top player's chest pins opponent's chest/face. Legs sprawled back. Very heavy pressure position. Common transition from side control. Key attack: north-south choke (Kimura/guillotine style).
- **Category**: top
- **Gi/NoGi**: universal
- **Dominance**: dominant
- **Entries**:
  - (side_control, spin_to_north_south, transition)
  - (knee_on_belly, spin_to_north_south, transition)
- **Exits**:
  - (side_control, spin_to_side_control, transition)
  - (mount, spin_to_mount, transition)
  - (submission, north_south_choke, submission)
  - (submission, kimura, submission)
  - (submission, armbar, submission)
  - (half_guard, opponent_escapes, escape)
  - (bottom_turtle, opponent_turtles, escape)

#### 10. knee_on_belly
- **Name**: Knee on Belly
- **Description**: Top player places one knee on opponent's abdomen/chest while the other foot is posted on the mat for base. Extremely uncomfortable pressure position. Highly mobile — easy to transition to mount, side control, or back take. 2 points IBJJF. Submissions: armbar, baseball bat choke, collar chokes, kimura.
- **Category**: top
- **Gi/NoGi**: universal
- **Dominance**: dominant
- **Entries**:
  - (side_control, insert_knee, transition)
  - (headquarters, pass_to_knee_on_belly, pass)
  - (north_south, transition_to_KOB, transition)
- **Exits**:
  - (mount, slide_to_mount, transition)
  - (side_control, settle_to_side_control, transition)
  - (back_control_hooks, opponent_turns_away, transition)
  - (north_south, spin_to_north_south, transition)
  - (submission, armbar, submission)
  - (submission, baseball_bat_choke, submission)
  - (submission, collar_choke, submission)
  - (submission, kimura, submission)
  - (half_guard, opponent_recovers, escape)
  - (open_guard, opponent_pushes_knee, escape)

#### 11. back_control_hooks
- **Name**: Back Mount with Hooks
- **Description**: Attacker behind opponent with both hooks (feet) inserted inside opponent's thighs. Seatbelt grip (one arm over shoulder, one under armpit, hands clasped). THE most dominant position in BJJ — 4 points IBJJF. Opponent cannot see attacks coming. Primary attack: rear naked choke.
- **Category**: top
- **Gi/NoGi**: universal
- **Dominance**: dominant
- **Entries**:
  - (top_turtle, insert_hooks, transition)
  - (mount, opponent_turns_to_escape, transition)
  - (side_control, opponent_gives_back, transition)
  - (back_control_body_triangle, switch_to_hooks, transition)
  - (closed_guard, back_take_from_guard, transition)
  - (de_la_riva, berimbolo, sweep)
  - (butterfly_guard, arm_drag_to_back, transition)
  - (half_guard, back_take_from_half, transition)
  - (bottom_turtle, opponent_exposes_back, transition)
  - (knee_on_belly, opponent_turns_away, transition)
  - (single_leg_x, back_take_from_SLX, transition)
  - (k_guard, back_take, transition)
- **Exits**:
  - (mount, roll_to_mount, transition)
  - (back_control_body_triangle, switch_to_body_triangle, transition)
  - (submission, rear_naked_choke, submission)
  - (submission, bow_and_arrow_choke, submission)
  - (submission, armbar_from_back, submission)
  - (submission, collar_choke, submission)
  - (submission, short_choke, submission)
  - (half_guard, opponent_escapes_to_guard, escape)
  - (closed_guard, opponent_escapes_to_guard, escape)
  - (side_control, opponent_escapes, escape)
  - (deep_half, opponent_goes_deep_half, escape)

#### 12. back_control_body_triangle
- **Name**: Back Mount with Body Triangle
- **Description**: Same as back mount but instead of hooks, legs form a triangle (figure-four) around opponent's torso. Extremely difficult to escape — locks bodies together. Used extensively in no-gi and MMA. The body triangle itself can be a submission (rib pressure). Common in high-level competition.
- **Category**: top
- **Gi/NoGi**: universal
- **Dominance**: dominant
- **Entries**:
  - (back_control_hooks, switch_to_body_triangle, transition)
  - (top_turtle, insert_body_triangle, transition)
- **Exits**:
  - (back_control_hooks, switch_to_hooks, transition)
  - (submission, rear_naked_choke, submission)
  - (submission, armbar_from_back, submission)
  - (submission, body_triangle_squeeze, submission)
  - (half_guard, opponent_escapes, escape)
  - (mount, roll_to_mount, transition)

#### 13. crucifix
- **Name**: Crucifix Position
- **Description**: Attacker is behind/perpendicular to opponent, controlling both arms — one arm trapped between attacker's legs, the other controlled by attacker's arms. Opponent's arms spread like a crucifix. Entered most commonly from top turtle when opponent reaches back. Opens neck for chokes with zero defense possible.
- **Category**: top
- **Gi/NoGi**: universal
- **Dominance**: dominant
- **Entries**:
  - (top_turtle, trap_arm_step_over, transition)
  - (side_control, step_over_arm, transition)
  - (back_control_hooks, crucifix_from_back, transition)
- **Exits**:
  - (submission, rear_naked_choke, submission)
  - (submission, armbar, submission)
  - (submission, neck_crank, submission)
  - (back_control_hooks, release_to_back, transition)
  - (side_control, settle_to_side, transition)

#### 14. top_turtle
- **Name**: Top Turtle / Front Headlock Position
- **Description**: Opponent is in turtle (on hands and knees, elbows tucked). Attacker is on top or to the side with control — options include seatbelt grip, front headlock, or riding position. Goal: take the back, flatten opponent, or submit via choke. Common after failed takedown or guard pass.
- **Category**: top
- **Gi/NoGi**: universal
- **Dominance**: dominant
- **Entries**:
  - (standing_neutral, snap_down, takedown)
  - (side_control, opponent_turtles, escape)
  - (north_south, opponent_turtles, escape)
  - (top_half_guard, opponent_turtles, escape)
  - (scramble, opponent_turtles, transition)
  - (single_leg, sprawl_to_front_headlock, transition)
- **Exits**:
  - (back_control_hooks, insert_hooks, transition)
  - (back_control_body_triangle, insert_body_triangle, transition)
  - (crucifix, trap_arm_step_over, transition)
  - (truck, truck_roll, transition)
  - (side_control, flatten_out, transition)
  - (submission, guillotine, submission)
  - (submission, darce_choke, submission)
  - (submission, anaconda_choke, submission)
  - (submission, clock_choke, submission)
  - (submission, peruvian_necktie, submission)

#### 15. top_half_guard
- **Name**: Top Half Guard
- **Description**: Top player is inside opponent's half guard — one leg trapped between opponent's legs. Top player works to free leg and advance to side control or mount. Key battles: underhook fight, crossface pressure, knee cut vs. opponent's frames. Transitional position — neither fully passing nor fully in guard.
- **Category**: top
- **Gi/NoGi**: universal
- **Dominance**: position_dependent
- **Entries**:
  - (side_control, opponent_recovers_half, escape)
  - (mount, opponent_traps_leg, escape)
  - (top_closed_guard, open_guard_to_half, pass)
  - (headquarters, stall_in_half, transition)
  - (standing_neutral, takedown_to_half, takedown)
- **Exits**:
  - (side_control, pass_half_guard, pass)
  - (mount, pass_to_mount, pass)
  - (knee_on_belly, pass_to_KOB, pass)
  - (back_control_hooks, opponent_gives_back, transition)
  - (top_turtle, opponent_turtles, escape)
  - (submission, kimura, submission)
  - (submission, darce_choke, submission)
  - (submission, guillotine, submission)
  - (submission, americana, submission)
  - (half_guard, opponent_sweeps, sweep)
  - (deep_half, opponent_enters_deep_half, transition)

#### 16. top_closed_guard
- **Name**: Inside Opponent's Closed Guard (Top)
- **Description**: Top player is inside opponent's closed guard (legs locked behind back). Disadvantageous for the top player who must break the guard open to pass. Must maintain posture to avoid sweeps and submissions. Key priorities: posture, grip fighting, guard break, then pass.
- **Category**: top
- **Gi/NoGi**: universal
- **Dominance**: disadvantaged
- **Entries**:
  - (standing_neutral, takedown_into_guard, takedown)
  - (standing_neutral, opponent_pulls_guard, transition)
  - (double_leg, land_in_guard, takedown)
  - (closed_guard, sweep_defense, transition)
- **Exits**:
  - (headquarters, break_guard_to_headquarters, pass)
  - (top_half_guard, break_guard_to_half, pass)
  - (standing_neutral, stand_up_in_guard, transition)
  - (side_control, guard_pass, pass)
  - (submission, can_opener, submission)
  - (mount, opponent_hip_bump_sweeps, sweep) — opponent sweeps you
  - (back_control_hooks, opponent_takes_back, transition) — opponent attacks

#### 17. headquarters
- **Name**: Headquarters Passing Position
- **Description**: Passer has one knee between opponent's legs (splitting the guard) with the other leg posted outside. A command center for guard passing — from here you can launch knee cut, toreando, leg drag, long step, or X-pass. Named for being the "headquarters" from which all passes originate. Critical transitional passing position.
- **Category**: top
- **Gi/NoGi**: universal
- **Dominance**: position_dependent (slight advantage)
- **Entries**:
  - (top_closed_guard, break_guard, pass)
  - (open_guard, engage_guard, transition)
  - (de_la_riva, strip_DLR_hook, transition)
  - (butterfly_guard, stuff_hooks, transition)
  - (standing_neutral, approach_seated_guard, transition)
  - (spider_guard, strip_grips, transition)
- **Exits**:
  - (side_control, knee_cut_pass, pass)
  - (side_control, toreando_pass, pass)
  - (side_control, leg_drag_pass, pass)
  - (side_control, long_step_pass, pass)
  - (side_control, stack_pass, pass)
  - (knee_on_belly, pass_to_KOB, pass)
  - (mount, direct_mount_pass, pass)
  - (back_control_hooks, leg_drag_to_back, pass)
  - (top_half_guard, stall_in_half, transition)
  - (half_guard, opponent_recovers_half, escape)
  - (de_la_riva, opponent_reinserts_hook, transition)
  - (single_leg_x, opponent_enters_SLX, transition)

---

### Bottom Positions

#### 18. closed_guard
- **Name**: Closed Guard
- **Description**: Bottom player has legs wrapped around opponent's torso with ankles locked behind their back. The foundational guard of BJJ. Excellent control position — can break posture, attack submissions, and sweep. Key controls: collar/sleeve grips (gi) or wrist/head control (nogi), breaking opponent's posture with legs.
- **Category**: bottom
- **Gi/NoGi**: universal
- **Dominance**: neutral (slight advantage for guard player)
- **Entries**:
  - (standing_neutral, guard_pull, transition)
  - (open_guard, close_guard, transition)
  - (half_guard, recover_full_guard, escape)
  - (mount, escape_to_guard, escape)
  - (side_control, recover_guard, escape)
  - (bottom_turtle, guard_recovery, escape)
- **Exits**:
  - (mount, hip_bump_sweep, sweep)
  - (mount, flower_sweep / pendulum_sweep, sweep)
  - (mount, scissor_sweep, sweep)
  - (back_control_hooks, back_take_from_guard, transition)
  - (open_guard, open_guard, transition)
  - (butterfly_guard, open_to_butterfly, transition)
  - (de_la_riva, open_to_DLR, transition)
  - (rubber_guard, overhook_to_rubber, transition)
  - (submission, armbar_from_guard, submission)
  - (submission, triangle_choke, submission)
  - (submission, omoplata, submission)
  - (submission, kimura, submission)
  - (submission, guillotine, submission)
  - (submission, cross_collar_choke, submission)
  - (submission, gogoplata, submission)
  - (top_closed_guard, opponent_passes, pass) — losing the guard

#### 19. open_guard
- **Name**: Open Guard (Generic)
- **Description**: Bottom player on back or seated with legs not locked around opponent. Legs are used as frames, hooks, and distance managers. Umbrella term for any guard where legs are not closed. Can be supine (on back) or seated. Foundation from which all specialized open guards branch.
- **Category**: bottom
- **Gi/NoGi**: universal
- **Dominance**: neutral
- **Entries**:
  - (closed_guard, opponent_opens_guard, transition)
  - (standing_neutral, seated_guard_pull, transition)
  - (side_control, recover_guard, escape)
  - (mount, escape_to_open_guard, escape)
  - (bottom_turtle, guard_recovery, escape)
  - (knee_on_belly, push_knee_recover, escape)
- **Exits**:
  - (closed_guard, close_guard, transition)
  - (de_la_riva, hook_DLR, transition)
  - (reverse_de_la_riva, hook_RDLR, transition)
  - (spider_guard, establish_spider, transition)
  - (lasso_guard, insert_lasso, transition)
  - (butterfly_guard, sit_up_hook, transition)
  - (x_guard, enter_x_guard, transition)
  - (single_leg_x, enter_SLX, transition)
  - (half_guard, opponent_passes_to_half, transition)
  - (k_guard, enter_k_guard, transition)
  - (worm_guard, feed_lapel, transition)
  - (submission, triangle_from_open, submission)
  - (submission, armbar_from_open, submission)
  - (submission, omoplata, submission)
  - (side_control, opponent_passes, pass)

#### 20. de_la_riva
- **Name**: De La Riva Guard
- **Description**: Bottom player hooks one leg around the outside of opponent's lead leg (foot on far hip or behind knee), while the other foot pushes on opponent's far hip or knee. Named after Ricardo De La Riva. Sleeve/collar grips (gi) or ankle/wrist control (nogi). Excellent for off-balancing, sweeping, and transitioning to berimbolo or X-guard.
- **Category**: bottom
- **Gi/NoGi**: universal (strongest in gi)
- **Dominance**: neutral
- **Entries**:
  - (open_guard, hook_DLR, transition)
  - (closed_guard, open_to_DLR, transition)
  - (spider_guard, transition_to_DLR, transition)
  - (butterfly_guard, transition_to_DLR, transition)
  - (headquarters, reinsert_hook, transition)
  - (half_guard, transition_to_DLR, transition)
- **Exits**:
  - (back_control_hooks, berimbolo, sweep)
  - (x_guard, enter_x_guard, transition)
  - (single_leg_x, enter_SLX, transition)
  - (reverse_de_la_riva, switch_hooks, transition)
  - (k_guard, enter_k_guard, transition)
  - (mount, DLR_sweep, sweep)
  - (submission, ankle_lock, submission)
  - (submission, triangle, submission)
  - (submission, omoplata, submission)
  - (side_control, opponent_passes, pass)
  - (top_turtle, opponent_falls_to_turtle, sweep)

#### 21. reverse_de_la_riva
- **Name**: Reverse De La Riva Guard
- **Description**: Bottom player hooks inside of opponent's lead leg from the outside (opposite direction from standard DLR). Foot goes between opponent's legs and hooks the far thigh. Often used when opponent is in combat base or attempting a knee cut pass. Gateway to kiss of the dragon (reverse berimbolo) back take, deep half, and crab ride.
- **Category**: bottom
- **Gi/NoGi**: universal
- **Dominance**: neutral
- **Entries**:
  - (open_guard, hook_RDLR, transition)
  - (de_la_riva, switch_to_RDLR, transition)
  - (half_guard, transition_to_RDLR, transition)
  - (headquarters, counter_knee_cut, transition)
  - (z_guard, transition_to_RDLR, transition)
- **Exits**:
  - (back_control_hooks, kiss_of_the_dragon, sweep)
  - (deep_half, enter_deep_half, transition)
  - (single_leg_x, enter_SLX, transition)
  - (x_guard, enter_x_guard, transition)
  - (k_guard, enter_k_guard, transition)
  - (de_la_riva, switch_to_DLR, transition)
  - (mount, RDLR_sweep, sweep)
  - (submission, ankle_lock, submission)
  - (side_control, opponent_passes, pass)

#### 22. spider_guard
- **Name**: Spider Guard
- **Description**: Gi-specific guard where bottom player grips both sleeves and places feet on opponent's biceps, creating distance and control via extended legs. Push-pull dynamic. Excellent for sweeps (lasso, triangle setups) and controlling distance. Named for the "web" of control created by extended limbs.
- **Category**: bottom
- **Gi/NoGi**: gi_only
- **Dominance**: neutral
- **Entries**:
  - (open_guard, grip_sleeves_feet_on_biceps, transition)
  - (closed_guard, open_to_spider, transition)
  - (de_la_riva, transition_to_spider, transition)
  - (lasso_guard, switch_to_spider, transition)
- **Exits**:
  - (lasso_guard, insert_lasso, transition)
  - (de_la_riva, drop_to_DLR, transition)
  - (mount, spider_sweep, sweep)
  - (submission, triangle_choke, submission)
  - (submission, omoplata, submission)
  - (submission, armbar, submission)
  - (submission, bicep_slicer, submission)
  - (side_control, opponent_strips_grips_and_passes, pass)

#### 23. lasso_guard
- **Name**: Lasso Guard
- **Description**: Gi-specific guard where bottom player wraps one leg around opponent's arm (threading the shin behind the tricep) while gripping the sleeve. Creates extreme off-balancing. Often combined with spider guard on the other side. Powerful sweeping and submission position. Opponent's mobility is severely restricted.
- **Category**: bottom
- **Gi/NoGi**: gi_only
- **Dominance**: neutral (slight advantage)
- **Entries**:
  - (open_guard, insert_lasso, transition)
  - (spider_guard, thread_leg_for_lasso, transition)
  - (closed_guard, open_to_lasso, transition)
- **Exits**:
  - (mount, balloon_sweep, sweep)
  - (mount, tripod_sweep, sweep)
  - (spider_guard, remove_lasso, transition)
  - (x_guard, lasso_to_x, transition)
  - (submission, triangle_choke, submission)
  - (submission, omoplata, submission)
  - (submission, armbar, submission)
  - (submission, lasso_sweep_to_armbar, submission)
  - (side_control, opponent_passes, pass)

#### 24. x_guard
- **Name**: X-Guard
- **Description**: Bottom player is underneath opponent with legs forming an X shape — one foot on far hip, other foot on near inner thigh, hooks crossed. Popularized by Marcelo Garcia. Extremely powerful sweeping position — controls opponent's base completely. Common entries from butterfly guard, DLR, and SLX.
- **Category**: bottom
- **Gi/NoGi**: universal
- **Dominance**: neutral (strong sweeping advantage)
- **Entries**:
  - (butterfly_guard, elevator_to_x_guard, transition)
  - (de_la_riva, thread_to_x_guard, transition)
  - (single_leg_x, transition_to_full_x, transition)
  - (open_guard, enter_x_guard, transition)
  - (reverse_de_la_riva, enter_x_guard, transition)
  - (lasso_guard, lasso_to_x, transition)
  - (half_guard, x_guard_entry, transition)
- **Exits**:
  - (mount, technical_standup_sweep, sweep)
  - (mount, overhead_sweep, sweep)
  - (single_leg_x, transition_to_SLX, transition)
  - (single_leg, standup_to_single, takedown)
  - (back_control_hooks, back_take, transition)
  - (side_control, opponent_passes, pass)

#### 25. single_leg_x
- **Name**: Single Leg X / Ashi Garami
- **Description**: Bottom player controls one of opponent's legs — outside foot on far hip, inside leg hooks behind opponent's knee, legs crossed. Also called ashi garami entry position. Gateway to leg locks AND sweeps. Popularized in modern nogi BJJ. Can be played offensively (leg attacks) or as a sweeping guard.
- **Category**: bottom
- **Gi/NoGi**: universal (strongest nogi)
- **Dominance**: neutral
- **Entries**:
  - (butterfly_guard, failed_sweep_to_SLX, transition)
  - (x_guard, transition_to_SLX, transition)
  - (de_la_riva, enter_SLX, transition)
  - (reverse_de_la_riva, enter_SLX, transition)
  - (open_guard, enter_SLX, transition)
  - (k_guard, enter_SLX, transition)
  - (half_guard, underhook_to_SLX, transition)
  - (headquarters, counter_to_SLX, transition)
  - (single_leg, counter_to_SLX, transition)
- **Exits**:
  - (x_guard, transition_to_full_x, transition)
  - (inside_sankaku, heel_hook_entry, transition)
  - (standard_ashi, transition_to_ashi, transition)
  - (outside_ashi, transition_to_outside, transition)
  - (back_control_hooks, back_take_from_SLX, transition)
  - (mount, SLX_sweep, sweep)
  - (submission, straight_ankle_lock, submission)
  - (submission, heel_hook, submission)
  - (submission, kneebar, submission)
  - (submission, toe_hold, submission)
  - (side_control, opponent_passes, pass)

#### 26. butterfly_guard
- **Name**: Butterfly Guard
- **Description**: Bottom player sits with both feet hooked under opponent's thighs (insteps against inner thighs), knees flared out. Seated posture. Underhook battle is critical. Popularized by Marcelo Garcia. Extremely versatile — sweeps, back takes via arm drag, and transitions to X-guard/SLX. Works in both gi and nogi.
- **Category**: bottom
- **Gi/NoGi**: universal
- **Dominance**: neutral
- **Entries**:
  - (open_guard, sit_up_with_hooks, transition)
  - (closed_guard, open_to_butterfly, transition)
  - (half_guard, recover_to_butterfly, transition)
  - (standing_neutral, seated_guard_pull, transition)
  - (bottom_turtle, sit_to_butterfly, escape)
- **Exits**:
  - (mount, butterfly_hook_sweep, sweep)
  - (mount, elevator_sweep, sweep)
  - (back_control_hooks, arm_drag_to_back, transition)
  - (x_guard, enter_x_guard, transition)
  - (single_leg_x, enter_SLX, transition)
  - (de_la_riva, transition_to_DLR, transition)
  - (half_guard, opponent_smashes_to_half, transition)
  - (submission, guillotine, submission)
  - (submission, kimura, submission)
  - (submission, arm_drag_to_RNC, submission)
  - (side_control, opponent_passes, pass)
  - (headquarters, opponent_stuffs_hooks, pass)

#### 27. half_guard
- **Name**: Half Guard Bottom
- **Description**: Bottom player has one of opponent's legs trapped between both legs. Fundamental recovery position — often arrived at when failing to maintain full guard. Key concepts: get on your side, fight for underhook, use knee shield. Gateway to deep half, dogfight, or back takes. Z-guard is a variation with knee shield.
- **Category**: bottom
- **Gi/NoGi**: universal
- **Dominance**: disadvantaged (but recoverable)
- **Entries**:
  - (closed_guard, opponent_opens_guard, transition)
  - (side_control, recover_half_guard, escape)
  - (mount, trap_leg_escape, escape)
  - (open_guard, opponent_passes_to_half, transition)
  - (butterfly_guard, opponent_smashes, transition)
  - (bottom_turtle, recover_half, escape)
  - (back_control_hooks, escape_to_half, escape)
  - (north_south, escape_to_half, escape)
- **Exits**:
  - (mount, old_school_sweep, sweep)
  - (mount, dogfight_sweep, sweep)
  - (mount, underhook_sweep, sweep)
  - (back_control_hooks, back_take_from_half, transition)
  - (deep_half, enter_deep_half, transition)
  - (z_guard, insert_knee_shield, transition)
  - (closed_guard, recover_full_guard, transition)
  - (butterfly_guard, recover_butterfly, transition)
  - (single_leg_x, enter_SLX, transition)
  - (x_guard, enter_x_guard, transition)
  - (de_la_riva, recover_to_DLR, transition)
  - (reverse_de_la_riva, recover_to_RDLR, transition)
  - (submission, kimura, submission)
  - (submission, guillotine, submission)
  - (side_control, opponent_passes, pass)

#### 28. deep_half
- **Name**: Deep Half Guard
- **Description**: Variation of half guard where bottom player goes deep underneath opponent, getting their head and shoulders under opponent's hips. One leg still trapped. Extremely effective sweeping position once achieved — uses leverage to off-balance even much larger opponents. Pioneered by Jeff Glover, Jake Shields. Key: get deep under opponent's center of gravity.
- **Category**: bottom
- **Gi/NoGi**: universal
- **Dominance**: neutral (strong sweeping position)
- **Entries**:
  - (half_guard, scoot_under_deep, transition)
  - (reverse_de_la_riva, enter_deep_half, transition)
  - (z_guard, enter_deep_half, transition)
  - (closed_guard, dive_to_deep_half, transition)
  - (back_control_hooks, counter_to_deep_half, escape)
- **Exits**:
  - (mount, waiter_sweep, sweep)
  - (mount, homer_simpson_sweep, sweep)
  - (mount, deep_half_sweep, sweep)
  - (back_control_hooks, back_take_from_deep_half, transition)
  - (single_leg_x, transition_to_SLX, transition)
  - (x_guard, transition_to_x, transition)
  - (half_guard, opponent_flattens_you, transition)
  - (submission, toe_hold, submission)
  - (submission, kneebar, submission)
  - (side_control, opponent_passes, pass)

#### 29. z_guard
- **Name**: Z-Guard / Knee Shield
- **Description**: Half guard variation where bottom player inserts a knee shield (shin) across opponent's chest/hip, creating a frame that prevents the top player from flattening them. Named for the Z-shape created by the legs. Excellent for maintaining distance and transitioning offensively. Also called knee shield half guard.
- **Category**: bottom
- **Gi/NoGi**: universal
- **Dominance**: neutral
- **Entries**:
  - (half_guard, insert_knee_shield, transition)
  - (open_guard, opponent_passes_to_z, transition)
  - (closed_guard, open_to_z_guard, transition)
  - (side_control, recover_z_guard, escape)
- **Exits**:
  - (half_guard, opponent_clears_shield, transition)
  - (deep_half, enter_deep_half, transition)
  - (butterfly_guard, switch_to_butterfly, transition)
  - (reverse_de_la_riva, transition_to_RDLR, transition)
  - (mount, z_guard_sweep, sweep)
  - (back_control_hooks, back_take, transition)
  - (submission, kimura, submission)
  - (submission, omoplata, submission)
  - (submission, loop_choke, submission)
  - (side_control, opponent_passes, pass)

#### 30. worm_guard
- **Name**: Worm Guard
- **Description**: Gi-only guard created by Keenan Cornelius (2014). Bottom player feeds opponent's own lapel around their shin and grips it with the far hand, threading it under opponent's leg. The lapel wrap creates extreme off-balancing control. Opponent cannot move freely. Opens sweeps, back takes, and transitions to other lapel guards (squid guard, ringworm guard).
- **Category**: bottom
- **Gi/NoGi**: gi_only
- **Dominance**: neutral (strong control)
- **Entries**:
  - (open_guard, feed_lapel, transition)
  - (de_la_riva, feed_lapel_from_DLR, transition)
  - (closed_guard, open_to_worm, transition)
  - (spider_guard, transition_to_worm, transition)
- **Exits**:
  - (back_control_hooks, worm_guard_back_take, sweep)
  - (mount, worm_guard_sweep, sweep)
  - (de_la_riva, remove_lapel_to_DLR, transition)
  - (x_guard, worm_to_x, transition)
  - (submission, omoplata, submission)
  - (submission, worm_guard_sweep_to_armbar, submission)
  - (side_control, opponent_strips_lapel_and_passes, pass)

#### 31. k_guard
- **Name**: K-Guard
- **Description**: Modern open guard developed by Lachlan Giles. Bottom player is on their back with one leg threaded behind opponent's lead leg (similar to DLR) but the other leg is positioned in front, creating a K-shape. Gateway to leg entanglements — primarily targets inside sankaku/saddle for heel hooks. Also allows back takes and sweeps. Nogi focused.
- **Category**: bottom
- **Gi/NoGi**: universal (strongest nogi)
- **Dominance**: neutral
- **Entries**:
  - (open_guard, enter_k_guard, transition)
  - (de_la_riva, transition_to_k_guard, transition)
  - (reverse_de_la_riva, transition_to_k_guard, transition)
  - (single_leg_x, transition_to_k_guard, transition)
  - (half_guard, enter_k_guard, transition)
  - (closed_guard, open_to_k_guard, transition)
- **Exits**:
  - (inside_sankaku, enter_saddle, transition)
  - (back_control_hooks, k_guard_back_take, transition)
  - (single_leg_x, enter_SLX, transition)
  - (fifty_fifty, enter_fifty_fifty, transition)
  - (submission, heel_hook, submission)
  - (mount, k_guard_sweep, sweep)
  - (side_control, opponent_passes, pass)

#### 32. rubber_guard
- **Name**: Rubber Guard
- **Description**: Nogi-focused guard (popularized by Eddie Bravo / 10th Planet) where bottom player brings one leg high over opponent's back/neck using flexibility, controlling with shin across opponent's shoulder while gripping own shin. Breaks opponent's posture completely. Sequence: mission control > rubber guard > various attacks. Requires above-average flexibility.
- **Category**: bottom
- **Gi/NoGi**: nogi_only (can be used in gi but designed for nogi)
- **Dominance**: neutral (strong control when established)
- **Entries**:
  - (closed_guard, overhook_to_rubber, transition)
  - (open_guard, rubber_guard_entry, transition)
  - (half_guard, rubber_guard_from_half, transition)
- **Exits**:
  - (submission, triangle_choke, submission)
  - (submission, omoplata, submission)
  - (submission, gogoplata, submission)
  - (submission, armbar, submission)
  - (submission, invisible_collar_choke, submission)
  - (closed_guard, lose_rubber_guard, transition)
  - (open_guard, opponent_postures, transition)

#### 33. fifty_fifty
- **Name**: 50/50 Guard
- **Description**: Symmetrical leg entanglement where both players have mirrored leg positions — each has one leg threaded through the other's guard. Neither player has clear positional advantage from the entanglement alone. Heavily used in leg lock exchanges and modern competition. Can be used to stall or to attack heel hooks. Common in ADCC-style nogi.
- **Category**: bottom
- **Gi/NoGi**: universal
- **Dominance**: neutral
- **Entries**:
  - (de_la_riva, berimbolo_to_fifty_fifty, transition)
  - (single_leg_x, transition_to_fifty_fifty, transition)
  - (inside_sankaku, escape_to_fifty_fifty, transition)
  - (x_guard, fifty_fifty_entry, transition)
  - (k_guard, enter_fifty_fifty, transition)
  - (open_guard, fifty_fifty_entry, transition)
  - (back_control_hooks, opponent_counters_to_fifty_fifty, escape)
- **Exits**:
  - (inside_sankaku, enter_saddle, transition)
  - (outside_ashi, disentangle_to_outside, transition)
  - (back_control_hooks, back_take_from_fifty_fifty, transition)
  - (standing_neutral, stand_up_from_fifty_fifty, transition)
  - (submission, heel_hook, submission)
  - (submission, toe_hold, submission)
  - (submission, kneebar, submission)
  - (submission, straight_ankle_lock, submission)
  - (mount, fifty_fifty_sweep, sweep)

#### 34. bottom_turtle
- **Name**: Turtle (Bottom, Defensive)
- **Description**: Defensive position on hands and knees with elbows tucked tight, chin down, hips low. Used as a defensive shell when guard is passed or during scrambles. Opponent will try to take back, flatten, or choke. Key defensive priorities: protect neck, keep elbows tight, create opportunities to escape. Not a position to stay in — transition out quickly.
- **Category**: bottom
- **Gi/NoGi**: universal
- **Dominance**: disadvantaged
- **Entries**:
  - (side_control, turtle_from_side_control, escape)
  - (half_guard, turtle_from_half, escape)
  - (north_south, turtle_escape, escape)
  - (open_guard, failed_guard_to_turtle, transition)
  - (standing_neutral, failed_takedown, transition)
  - (scramble, turtle_during_scramble, transition)
- **Exits**:
  - (closed_guard, granby_roll_to_guard, escape)
  - (open_guard, guard_recovery, escape)
  - (half_guard, sit_out_to_half, escape)
  - (butterfly_guard, sit_to_butterfly, escape)
  - (standing_neutral, stand_up, escape)
  - (single_leg, sit_out_to_single, escape)
  - (side_control, sit_out_reversal, escape)
  - (submission, opponent_choke_from_turtle, submission) — opponent attacks

---

### Leg Lock Positions

#### 35. inside_sankaku
- **Name**: Inside Sankaku / 411 / Honeyhole
- **Description**: The most powerful leg lock position in grappling. Attacker's legs form a triangle (sankaku) around opponent's leg, with the attacking leg trapped inside. Also called 411, honeyhole, cross ashi garami, and saddle. Popularized by the Danaher Death Squad. Primary attack: inside heel hook. Secondary attacks: kneebar, toe hold on opposite leg. Extremely difficult to escape once locked.
- **Category**: leg_lock
- **Gi/NoGi**: universal (most common nogi)
- **Dominance**: dominant (for attacker)
- **Entries**:
  - (single_leg_x, heel_hook_entry, transition)
  - (fifty_fifty, enter_saddle, transition)
  - (k_guard, enter_inside_sankaku, transition)
  - (half_guard, leg_entry_from_half, transition)
  - (de_la_riva, inversion_to_sankaku, transition)
  - (standard_ashi, upgrade_to_sankaku, transition)
  - (outside_ashi, transition_to_inside, transition)
  - (back_control_hooks, leg_entanglement, transition)
  - (bottom_turtle, rolling_entry, transition)
- **Exits**:
  - (submission, inside_heel_hook, submission)
  - (submission, kneebar, submission)
  - (submission, toe_hold, submission)
  - (fifty_fifty, opponent_escapes_to_fifty_fifty, escape)
  - (single_leg_x, opponent_clears_triangle, escape)
  - (standing_neutral, opponent_stands_and_escapes, escape)

#### 36. outside_ashi
- **Name**: Outside Ashi Garami
- **Description**: Leg entanglement where attacker controls opponent's leg from the outside — both of attacker's legs are on the same (outside) side of the trapped leg. Less controlling than inside sankaku but still threatens heel hooks and toe holds. The "outside" refers to the attacker's hip being on the outside of opponent's hip. Safer entry point that can be upgraded.
- **Category**: leg_lock
- **Gi/NoGi**: universal
- **Dominance**: position_dependent
- **Entries**:
  - (single_leg_x, transition_to_outside, transition)
  - (fifty_fifty, disentangle_to_outside, transition)
  - (half_guard, outside_entry, transition)
  - (open_guard, outside_ashi_entry, transition)
  - (standard_ashi, switch_to_outside, transition)
  - (scramble, catch_outside_ashi, transition)
- **Exits**:
  - (inside_sankaku, upgrade_to_sankaku, transition)
  - (standard_ashi, switch_to_standard, transition)
  - (submission, outside_heel_hook, submission)
  - (submission, toe_hold, submission)
  - (submission, kneebar, submission)
  - (standing_neutral, opponent_escapes, escape)
  - (single_leg_x, back_to_SLX, transition)

#### 37. standard_ashi
- **Name**: Standard Ashi Garami
- **Description**: Basic leg entanglement position. Attacker has outside foot on opponent's hip, inside leg hooks behind opponent's knee. The most fundamental leg lock position — legal at all belt levels (when attacking with straight ankle lock, not reaping). Can be upgraded to more powerful positions. Also called irimi ashi garami.
- **Category**: leg_lock
- **Gi/NoGi**: universal
- **Dominance**: position_dependent
- **Entries**:
  - (single_leg_x, transition_to_standard, transition)
  - (open_guard, standard_ashi_entry, transition)
  - (closed_guard, ankle_lock_entry, transition)
  - (butterfly_guard, ashi_entry, transition)
  - (half_guard, ashi_from_half, transition)
  - (outside_ashi, switch_to_standard, transition)
  - (scramble, catch_ashi, transition)
- **Exits**:
  - (inside_sankaku, upgrade_to_sankaku, transition)
  - (outside_ashi, switch_to_outside, transition)
  - (submission, straight_ankle_lock, submission)
  - (submission, toe_hold, submission)
  - (submission, heel_hook, submission)
  - (submission, calf_slicer, submission)
  - (standing_neutral, opponent_escapes, escape)
  - (single_leg_x, back_to_SLX, transition)

#### 38. saddle
- **Name**: Saddle / Cross Ashi Garami
- **Description**: Often used interchangeably with inside sankaku, but specifically refers to the cross ashi configuration WITHOUT the triangle locked. Attacker's legs are crossed (not triangled) around opponent's leg with hips on the inside. Slightly less secure than full inside sankaku but still very strong. Same attacks available. Some systems distinguish saddle (crossed feet) from inside sankaku (triangled legs).
- **Category**: leg_lock
- **Gi/NoGi**: universal
- **Dominance**: dominant (for attacker)
- **Entries**:
  - (single_leg_x, cross_to_saddle, transition)
  - (fifty_fifty, enter_saddle, transition)
  - (k_guard, enter_saddle, transition)
  - (half_guard, saddle_entry, transition)
  - (standard_ashi, upgrade_to_saddle, transition)
  - (back_control_hooks, leg_entry, transition)
- **Exits**:
  - (inside_sankaku, lock_triangle, transition)
  - (submission, inside_heel_hook, submission)
  - (submission, kneebar, submission)
  - (submission, toe_hold, submission)
  - (fifty_fifty, opponent_escapes, escape)
  - (standing_neutral, opponent_clears, escape)

#### 39. truck
- **Name**: Truck Position
- **Description**: Attacker is behind opponent with a lockdown-style leg entanglement (calf ride / twisting leg control). One leg hooks inside opponent's legs from behind, other leg locks it in place. Unique position that threatens both back takes and leg locks simultaneously. Popularized by 10th Planet (Eddie Bravo). Entered from top turtle, crab ride, or back control.
- **Category**: leg_lock
- **Gi/NoGi**: universal
- **Dominance**: dominant (for attacker)
- **Entries**:
  - (top_turtle, truck_roll, transition)
  - (back_control_hooks, calf_ride_to_truck, transition)
  - (side_control, rolling_entry, transition)
  - (half_guard, truck_entry, transition)
- **Exits**:
  - (back_control_hooks, complete_back_take, transition)
  - (submission, twister, submission)
  - (submission, calf_slicer, submission)
  - (submission, banana_split, submission)
  - (inside_sankaku, transition_to_sankaku, transition)
  - (standing_neutral, opponent_escapes, escape)

---

### Transitional Positions

#### 40. scramble
- **Name**: Scramble / Transition
- **Description**: Chaotic transitional state where neither player has an established position. Both players are fighting for dominant position simultaneously. Occurs during failed takedowns, sweep attempts, guard passes, and escapes. Scrambling ability (athleticism, timing, spatial awareness) is a key differentiator at all levels. Not a stable position — resolves quickly into an established position.
- **Category**: transitional
- **Gi/NoGi**: universal
- **Dominance**: neutral
- **Entries**:
  - (any_position, failed_technique, transition) — any failed technique can lead to scramble
  - (standing_neutral, simultaneous_shots, transition)
  - (half_guard, scramble_from_half, transition)
  - (bottom_turtle, explosive_escape, escape)
- **Exits**:
  - (any_position, win_scramble, transition) — can resolve to any position
  - (standing_neutral, disengage, transition)
  - (side_control, win_top, transition)
  - (back_control_hooks, take_back, transition)
  - (bottom_turtle, turtle_up, transition)
  - (single_leg_x, catch_leg, transition)
  - (standard_ashi, catch_leg, transition)
  - (closed_guard, pull_guard, transition)

---

## Comprehensive Transition Map

### Legend
- **Type codes**: SUB = submission, SWP = sweep, ESC = escape, PAS = guard pass, TKD = takedown, TRN = transition

| # | From | To | Technique | Type | Gi/NoGi |
|---|------|----|-----------|----- |---------|
| **TAKEDOWNS** | | | | | |
| 1 | standing_neutral | single_leg | level change shot | TKD | universal |
| 2 | standing_neutral | double_leg | level change shot | TKD | universal |
| 3 | standing_neutral | top_turtle | snap down | TKD | universal |
| 4 | standing_neutral | side_control | hip throw (o goshi) | TKD | universal |
| 5 | standing_neutral | side_control | double leg finish | TKD | universal |
| 6 | standing_neutral | side_control | single leg finish | TKD | universal |
| 7 | clinch | side_control | body lock takedown | TKD | universal |
| 8 | clinch | top_turtle | arm drag snap down | TKD | universal |
| 9 | clinch | side_control | inside trip | TKD | universal |
| 10 | clinch | back_control_hooks | arm drag to back | TKD | universal |
| 11 | clinch | side_control | foot sweep (de ashi barai) | TKD | universal |
| 12 | clinch | side_control | uchi mata | TKD | universal |
| 13 | single_leg | side_control | run the pipe | TKD | universal |
| 14 | single_leg | top_half_guard | single leg finish | TKD | universal |
| 15 | double_leg | side_control | drive through | TKD | universal |
| 16 | double_leg | mount | blast double to mount | TKD | universal |
| **GUARD PULLS** | | | | | |
| 17 | standing_neutral | closed_guard | guard pull | TRN | universal |
| 18 | standing_neutral | open_guard | seated guard pull | TRN | universal |
| 19 | standing_neutral | butterfly_guard | butterfly guard pull | TRN | universal |
| 20 | standing_neutral | de_la_riva | sit to DLR | TRN | universal |
| **GUARD PASSES** | | | | | |
| 21 | top_closed_guard | headquarters | break guard to HQ | PAS | universal |
| 22 | top_closed_guard | side_control | stack pass | PAS | universal |
| 23 | top_closed_guard | top_half_guard | break guard to half | PAS | universal |
| 24 | headquarters | side_control | knee cut pass | PAS | universal |
| 25 | headquarters | side_control | toreando pass | PAS | universal |
| 26 | headquarters | side_control | leg drag pass | PAS | universal |
| 27 | headquarters | side_control | long step pass | PAS | universal |
| 28 | headquarters | side_control | stack pass (double under) | PAS | universal |
| 29 | headquarters | mount | direct mount pass | PAS | universal |
| 30 | headquarters | knee_on_belly | knee cut to KOB | PAS | universal |
| 31 | headquarters | back_control_hooks | leg drag to back | PAS | universal |
| 32 | top_half_guard | side_control | cross face pass | PAS | universal |
| 33 | top_half_guard | side_control | knee cut from half | PAS | universal |
| 34 | top_half_guard | mount | mount from half guard | PAS | universal |
| 35 | top_half_guard | knee_on_belly | pass to KOB | PAS | universal |
| 36 | top_half_guard | back_control_hooks | opponent gives back | PAS | universal |
| **POSITION ADVANCES (top)** | | | | | |
| 37 | side_control | mount | leg swing to mount | TRN | universal |
| 38 | side_control | knee_on_belly | insert knee | TRN | universal |
| 39 | side_control | north_south | spin to north south | TRN | universal |
| 40 | side_control | back_control_hooks | opponent turns away | TRN | universal |
| 41 | side_control | crucifix | step over arm | TRN | universal |
| 42 | knee_on_belly | mount | slide to mount | TRN | universal |
| 43 | knee_on_belly | side_control | settle back | TRN | universal |
| 44 | knee_on_belly | back_control_hooks | opponent turns away | TRN | universal |
| 45 | knee_on_belly | north_south | spin to north south | TRN | universal |
| 46 | north_south | side_control | spin to side control | TRN | universal |
| 47 | north_south | mount | spin to mount | TRN | universal |
| 48 | mount | high_mount | walk knees up | TRN | universal |
| 49 | mount | s_mount | step foot up | TRN | universal |
| 50 | mount | back_control_hooks | opponent turns to escape | TRN | universal |
| 51 | high_mount | s_mount | transition to S | TRN | universal |
| 52 | back_control_hooks | back_control_body_triangle | switch to body triangle | TRN | universal |
| 53 | back_control_body_triangle | back_control_hooks | switch to hooks | TRN | universal |
| 54 | top_turtle | back_control_hooks | insert hooks | TRN | universal |
| 55 | top_turtle | back_control_body_triangle | insert body triangle | TRN | universal |
| 56 | top_turtle | crucifix | trap arm step over | TRN | universal |
| 57 | top_turtle | truck | truck roll | TRN | universal |
| 58 | top_turtle | side_control | flatten out | TRN | universal |
| **SWEEPS** | | | | | |
| 59 | closed_guard | mount | hip bump sweep | SWP | universal |
| 60 | closed_guard | mount | scissor sweep | SWP | universal |
| 61 | closed_guard | mount | flower sweep / pendulum sweep | SWP | universal |
| 62 | closed_guard | mount | elevator sweep | SWP | universal |
| 63 | closed_guard | back_control_hooks | back take from guard | SWP | universal |
| 64 | butterfly_guard | mount | butterfly hook sweep | SWP | universal |
| 65 | butterfly_guard | mount | elevator sweep | SWP | universal |
| 66 | butterfly_guard | back_control_hooks | arm drag to back | SWP | universal |
| 67 | half_guard | mount | old school sweep | SWP | universal |
| 68 | half_guard | mount | dogfight sweep | SWP | universal |
| 69 | half_guard | mount | plan B sweep (underhook) | SWP | universal |
| 70 | half_guard | back_control_hooks | back take from half | SWP | universal |
| 71 | deep_half | mount | waiter sweep | SWP | universal |
| 72 | deep_half | mount | homer simpson sweep | SWP | universal |
| 73 | deep_half | mount | deep half standard sweep | SWP | universal |
| 74 | deep_half | back_control_hooks | back take from deep half | SWP | universal |
| 75 | z_guard | mount | z guard sweep | SWP | universal |
| 76 | z_guard | back_control_hooks | back take from z guard | SWP | universal |
| 77 | de_la_riva | back_control_hooks | berimbolo | SWP | universal |
| 78 | de_la_riva | mount | DLR ankle pick sweep | SWP | universal |
| 79 | de_la_riva | top_turtle | DLR trip sweep | SWP | universal |
| 80 | reverse_de_la_riva | back_control_hooks | kiss of the dragon | SWP | universal |
| 81 | reverse_de_la_riva | mount | RDLR sweep | SWP | universal |
| 82 | spider_guard | mount | spider sweep | SWP | gi_only |
| 83 | lasso_guard | mount | balloon sweep | SWP | gi_only |
| 84 | lasso_guard | mount | tripod sweep | SWP | gi_only |
| 85 | x_guard | mount | technical standup sweep | SWP | universal |
| 86 | x_guard | mount | overhead sweep | SWP | universal |
| 87 | single_leg_x | mount | SLX sweep | SWP | universal |
| 88 | worm_guard | mount | worm guard sweep | SWP | gi_only |
| 89 | worm_guard | back_control_hooks | worm guard back take | SWP | gi_only |
| 90 | fifty_fifty | mount | fifty fifty sweep | SWP | universal |
| 91 | k_guard | mount | k guard sweep | SWP | universal |
| 92 | k_guard | back_control_hooks | k guard back take | SWP | universal |
| 93 | rubber_guard | mount | rubber guard sweep | SWP | nogi_only |
| **ESCAPES** | | | | | |
| 94 | mount | half_guard | trap and roll (upa) | ESC | universal |
| 95 | mount | half_guard | elbow knee escape (shrimp) | ESC | universal |
| 96 | mount | closed_guard | recover guard | ESC | universal |
| 97 | side_control | half_guard | shrimp to half guard | ESC | universal |
| 98 | side_control | closed_guard | shrimp to full guard | ESC | universal |
| 99 | side_control | bottom_turtle | ghost escape to turtle | ESC | universal |
| 100 | side_control | standing_neutral | underhook to standup | ESC | universal |
| 101 | side_control | open_guard | frame and reguard | ESC | universal |
| 102 | north_south | half_guard | shrimp escape | ESC | universal |
| 103 | north_south | bottom_turtle | turtle escape | ESC | universal |
| 104 | knee_on_belly | half_guard | push knee and recover | ESC | universal |
| 105 | knee_on_belly | open_guard | push knee reguard | ESC | universal |
| 106 | back_control_hooks | half_guard | escape to half | ESC | universal |
| 107 | back_control_hooks | closed_guard | escape to guard | ESC | universal |
| 108 | back_control_hooks | side_control | slide to side escape | ESC | universal |
| 109 | back_control_body_triangle | half_guard | body triangle escape | ESC | universal |
| 110 | bottom_turtle | closed_guard | granby roll to guard | ESC | universal |
| 111 | bottom_turtle | open_guard | sit out to guard | ESC | universal |
| 112 | bottom_turtle | half_guard | peterson roll | ESC | universal |
| 113 | bottom_turtle | standing_neutral | stand up escape | ESC | universal |
| 114 | bottom_turtle | butterfly_guard | sit to butterfly | ESC | universal |
| 115 | bottom_turtle | single_leg | sit out to single leg | ESC | universal |
| 116 | crucifix | side_control | roll out of crucifix | ESC | universal |
| 117 | inside_sankaku | fifty_fifty | boot escape | ESC | universal |
| 118 | inside_sankaku | standing_neutral | stand and clear | ESC | universal |
| **GUARD TRANSITIONS (bottom to bottom)** | | | | | |
| 119 | closed_guard | open_guard | open guard | TRN | universal |
| 120 | closed_guard | rubber_guard | overhook to mission control | TRN | universal |
| 121 | open_guard | de_la_riva | hook DLR | TRN | universal |
| 122 | open_guard | reverse_de_la_riva | hook RDLR | TRN | universal |
| 123 | open_guard | spider_guard | grip sleeves feet on biceps | TRN | gi_only |
| 124 | open_guard | butterfly_guard | sit up with hooks | TRN | universal |
| 125 | open_guard | k_guard | enter K guard | TRN | universal |
| 126 | open_guard | worm_guard | feed lapel | TRN | gi_only |
| 127 | open_guard | lasso_guard | insert lasso | TRN | gi_only |
| 128 | de_la_riva | x_guard | thread to X guard | TRN | universal |
| 129 | de_la_riva | single_leg_x | enter SLX | TRN | universal |
| 130 | de_la_riva | reverse_de_la_riva | switch hooks | TRN | universal |
| 131 | de_la_riva | k_guard | DLR to K guard | TRN | universal |
| 132 | de_la_riva | worm_guard | feed lapel from DLR | TRN | gi_only |
| 133 | reverse_de_la_riva | deep_half | enter deep half | TRN | universal |
| 134 | reverse_de_la_riva | single_leg_x | RDLR to SLX | TRN | universal |
| 135 | reverse_de_la_riva | k_guard | RDLR to K guard | TRN | universal |
| 136 | spider_guard | lasso_guard | thread leg for lasso | TRN | gi_only |
| 137 | spider_guard | de_la_riva | drop to DLR | TRN | gi_only |
| 138 | lasso_guard | x_guard | lasso to X guard | TRN | gi_only |
| 139 | butterfly_guard | x_guard | elevator to X guard | TRN | universal |
| 140 | butterfly_guard | single_leg_x | failed sweep to SLX | TRN | universal |
| 141 | butterfly_guard | de_la_riva | butterfly to DLR | TRN | universal |
| 142 | half_guard | deep_half | scoot under | TRN | universal |
| 143 | half_guard | z_guard | insert knee shield | TRN | universal |
| 144 | half_guard | butterfly_guard | recover butterfly | TRN | universal |
| 145 | half_guard | single_leg_x | underhook to SLX | TRN | universal |
| 146 | half_guard | reverse_de_la_riva | half to RDLR | TRN | universal |
| 147 | z_guard | deep_half | z guard to deep half | TRN | universal |
| 148 | z_guard | reverse_de_la_riva | z to RDLR | TRN | universal |
| 149 | x_guard | single_leg_x | X to SLX | TRN | universal |
| 150 | single_leg_x | x_guard | SLX to full X | TRN | universal |
| 151 | k_guard | inside_sankaku | K guard to saddle | TRN | universal |
| 152 | k_guard | single_leg_x | K guard to SLX | TRN | universal |
| **LEG LOCK TRANSITIONS** | | | | | |
| 153 | single_leg_x | inside_sankaku | heel hook entry | TRN | universal |
| 154 | single_leg_x | outside_ashi | transition to outside | TRN | universal |
| 155 | single_leg_x | standard_ashi | transition to standard | TRN | universal |
| 156 | standard_ashi | inside_sankaku | upgrade to sankaku | TRN | universal |
| 157 | standard_ashi | outside_ashi | switch to outside | TRN | universal |
| 158 | outside_ashi | inside_sankaku | upgrade to sankaku | TRN | universal |
| 159 | fifty_fifty | inside_sankaku | enter saddle | TRN | universal |
| 160 | saddle | inside_sankaku | lock triangle | TRN | universal |
| 161 | inside_sankaku | fifty_fifty | opponent boot escapes | TRN | universal |
| 162 | truck | back_control_hooks | complete back take | TRN | universal |
| 163 | truck | inside_sankaku | truck to sankaku | TRN | universal |
| **SUBMISSIONS** | | | | | |
| 164 | mount | submission | armbar | SUB | universal |
| 165 | mount | submission | americana (keylock) | SUB | universal |
| 166 | mount | submission | cross collar choke | SUB | gi_only |
| 167 | mount | submission | ezekiel choke | SUB | universal |
| 168 | mount | submission | arm triangle (kata gatame) | SUB | universal |
| 169 | mount | submission | mounted triangle | SUB | universal |
| 170 | high_mount | submission | armbar | SUB | universal |
| 171 | high_mount | submission | arm triangle | SUB | universal |
| 172 | s_mount | submission | armbar | SUB | universal |
| 173 | side_control | submission | americana | SUB | universal |
| 174 | side_control | submission | kimura | SUB | universal |
| 175 | side_control | submission | arm triangle | SUB | universal |
| 176 | side_control | submission | paper cutter choke | SUB | gi_only |
| 177 | side_control | submission | baseball bat choke | SUB | gi_only |
| 178 | side_control | submission | bread cutter choke | SUB | gi_only |
| 179 | side_control | submission | straight armbar | SUB | universal |
| 180 | north_south | submission | north south choke | SUB | universal |
| 181 | north_south | submission | kimura | SUB | universal |
| 182 | knee_on_belly | submission | armbar | SUB | universal |
| 183 | knee_on_belly | submission | baseball bat choke | SUB | gi_only |
| 184 | knee_on_belly | submission | collar choke | SUB | gi_only |
| 185 | back_control_hooks | submission | rear naked choke | SUB | universal |
| 186 | back_control_hooks | submission | bow and arrow choke | SUB | gi_only |
| 187 | back_control_hooks | submission | armbar from back | SUB | universal |
| 188 | back_control_hooks | submission | short choke (mata leao) | SUB | universal |
| 189 | back_control_hooks | submission | collar choke from back | SUB | gi_only |
| 190 | back_control_body_triangle | submission | rear naked choke | SUB | universal |
| 191 | back_control_body_triangle | submission | body triangle squeeze | SUB | universal |
| 192 | crucifix | submission | rear naked choke | SUB | universal |
| 193 | crucifix | submission | armbar | SUB | universal |
| 194 | top_turtle | submission | guillotine | SUB | universal |
| 195 | top_turtle | submission | darce choke | SUB | universal |
| 196 | top_turtle | submission | anaconda choke | SUB | universal |
| 197 | top_turtle | submission | clock choke | SUB | gi_only |
| 198 | top_turtle | submission | peruvian necktie | SUB | universal |
| 199 | top_half_guard | submission | kimura | SUB | universal |
| 200 | top_half_guard | submission | darce choke | SUB | universal |
| 201 | top_half_guard | submission | guillotine | SUB | universal |
| 202 | top_half_guard | submission | americana | SUB | universal |
| 203 | closed_guard | submission | armbar from guard | SUB | universal |
| 204 | closed_guard | submission | triangle choke | SUB | universal |
| 205 | closed_guard | submission | omoplata | SUB | universal |
| 206 | closed_guard | submission | kimura | SUB | universal |
| 207 | closed_guard | submission | guillotine | SUB | universal |
| 208 | closed_guard | submission | cross collar choke | SUB | gi_only |
| 209 | closed_guard | submission | gogoplata | SUB | universal |
| 210 | spider_guard | submission | triangle choke | SUB | gi_only |
| 211 | spider_guard | submission | omoplata | SUB | gi_only |
| 212 | spider_guard | submission | armbar | SUB | gi_only |
| 213 | spider_guard | submission | bicep slicer | SUB | gi_only |
| 214 | lasso_guard | submission | triangle choke | SUB | gi_only |
| 215 | lasso_guard | submission | omoplata | SUB | gi_only |
| 216 | lasso_guard | submission | armbar | SUB | gi_only |
| 217 | butterfly_guard | submission | guillotine | SUB | universal |
| 218 | butterfly_guard | submission | kimura | SUB | universal |
| 219 | half_guard | submission | kimura | SUB | universal |
| 220 | half_guard | submission | guillotine | SUB | universal |
| 221 | z_guard | submission | kimura | SUB | universal |
| 222 | z_guard | submission | loop choke | SUB | gi_only |
| 223 | z_guard | submission | omoplata | SUB | universal |
| 224 | rubber_guard | submission | triangle choke | SUB | universal |
| 225 | rubber_guard | submission | omoplata | SUB | universal |
| 226 | rubber_guard | submission | gogoplata | SUB | universal |
| 227 | rubber_guard | submission | invisible collar choke | SUB | universal |
| 228 | de_la_riva | submission | ankle lock | SUB | universal |
| 229 | de_la_riva | submission | triangle | SUB | universal |
| 230 | inside_sankaku | submission | inside heel hook | SUB | universal |
| 231 | inside_sankaku | submission | kneebar | SUB | universal |
| 232 | inside_sankaku | submission | toe hold | SUB | universal |
| 233 | outside_ashi | submission | outside heel hook | SUB | universal |
| 234 | outside_ashi | submission | toe hold | SUB | universal |
| 235 | outside_ashi | submission | kneebar | SUB | universal |
| 236 | standard_ashi | submission | straight ankle lock | SUB | universal |
| 237 | standard_ashi | submission | toe hold | SUB | universal |
| 238 | standard_ashi | submission | heel hook | SUB | universal |
| 239 | standard_ashi | submission | calf slicer | SUB | universal |
| 240 | saddle | submission | inside heel hook | SUB | universal |
| 241 | saddle | submission | kneebar | SUB | universal |
| 242 | fifty_fifty | submission | heel hook | SUB | universal |
| 243 | fifty_fifty | submission | toe hold | SUB | universal |
| 244 | fifty_fifty | submission | kneebar | SUB | universal |
| 245 | fifty_fifty | submission | straight ankle lock | SUB | universal |
| 246 | single_leg_x | submission | straight ankle lock | SUB | universal |
| 247 | single_leg_x | submission | heel hook | SUB | universal |
| 248 | single_leg_x | submission | kneebar | SUB | universal |
| 249 | single_leg_x | submission | toe hold | SUB | universal |
| 250 | truck | submission | twister | SUB | universal |
| 251 | truck | submission | calf slicer | SUB | universal |
| 252 | truck | submission | banana split | SUB | universal |
| 253 | deep_half | submission | toe hold | SUB | universal |
| 254 | deep_half | submission | kneebar | SUB | universal |
| 255 | worm_guard | submission | omoplata | SUB | gi_only |
| 256 | k_guard | submission | heel hook | SUB | universal |

---

## Position Hierarchy (Dominance Ranking)

From most to least dominant (top player perspective):

```
1. back_control_body_triangle  (most dominant)
2. back_control_hooks
3. crucifix
4. s_mount
5. high_mount
6. mount
7. inside_sankaku / saddle (leg lock dominant)
8. knee_on_belly
9. truck
10. north_south
11. side_control
12. top_turtle
13. top_half_guard
14. headquarters
15. top_closed_guard (disadvantaged for top player)
```

From most to least advantageous (bottom player perspective):

```
1. deep_half (strong sweeping)
2. x_guard (strong sweeping)
3. worm_guard (strong control, gi)
4. single_leg_x (offensive leg attacks)
5. closed_guard (classic control)
6. k_guard (leg lock entries)
7. butterfly_guard (versatile)
8. z_guard (good frames)
9. de_la_riva / RDLR (offensive transitions)
10. spider_guard / lasso_guard (gi control)
11. rubber_guard (posture control)
12. fifty_fifty (neutral)
13. half_guard (recoverable but pressured)
14. open_guard (generic, must specialize)
15. bottom_turtle (defensive only)
```

---

## Summary Statistics

- **Total positions**: 40
- **Standing**: 4
- **Top**: 13
- **Bottom**: 17
- **Leg lock**: 5
- **Transitional**: 1
- **Total transitions in map**: 256
- **Takedowns**: 16
- **Guard pulls**: 4
- **Guard passes**: 16
- **Position advances**: 22
- **Sweeps**: 35
- **Escapes**: 25
- **Guard transitions**: 34
- **Leg lock transitions**: 11
- **Submissions**: 93

---

## Sources

- [Evolve MMA - Guard Types](https://evolve-mma.com/blog/10-types-of-bjj-guards-grapplers-should-know/)
- [BJJ Fanatics - Types of Guard](https://bjjfanatics.com/blogs/news/types-of-guard-in-bjj)
- [BJJ Graph - Positions and Transitions](https://bjjgraph.org/)
- [Grapplearts - Guard Glossary](https://www.grapplearts.com/A-Glossary-Of-Guards.pdf)
- [Evolve MMA - Inside Sankaku / 411](https://evolve-mma.com/blog/ultimate-guide-to-the-inside-sankaku-411-in-bjj/)
- [Jitseasy - Leglock Positions Guide](https://www.jitseasy.com/a-guide-to-the-main-leglock-positions-ashi-garami-saddle-leg-knot-5050-outside-ashi/)
- [BJJ Graph - Butterfly Guard](https://bjjgraph.org/Positions/Butterfly-Guard)
- [Evolve MMA - De La Riva Guard](https://evolve-mma.com/blog/what-is-the-de-la-riva-guard/)
- [Evolve MMA - Side Control Attacks](https://evolve-mma.com/blog/top-7-bjj-attacks-from-the-side-control-position/)
- [BJJ Fanatics - Homer Simpson Sweep](https://bjjfanatics.com/blogs/news/the-homer-simpson-sweep-from-deep-half-guard-with-jeff-glover)
- [Evolve MMA - Dogfight Position](https://evolve-mma.com/blog/understanding-the-dogfight-position-in-bjj/)
- [Evolve MMA - Turtle Escapes](https://evolve-mma.com/blog/5-best-turtle-escapes-in-bjj/)
- [BJJ Heroes - Crab Ride](https://www.bjjheroes.com/techniques/crab-ride)
- [BJJ Heroes - Worm Guard](https://www.bjjheroes.com/techniques/the-worm-guard)
- [Evolve MMA - Lasso Guard](https://evolve-mma.com/blog/complete-guide-to-the-bjj-lasso-guard/)
- [Grappling Insider - Fundamental Takedowns](https://grapplinginsider.com/5-fundamental-takedowns-every-grappler-should-know/)
- [Submeta - K-Guard by Lachlan Giles](https://submeta.io/@lachlangiles/courses/k-guard)
- [NAGA Fighter - Back Mount Guide](https://www.nagafighter.com/back-mount-in-bjj-master-the-ultimate-dominant-position/)
- [BJJ Graph - Half Guard](https://bjjgraph.org/Positions/Half-Guard)
- [Digitsu - Ultimate Guard Guide](https://digitsu.com/a/ultimate-guard-guide-in-bjj-overview-of-the-different-types-of-guards)
