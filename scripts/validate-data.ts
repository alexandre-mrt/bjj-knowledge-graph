/**
 * Referential-integrity validator for the dataset in `data/`.
 *
 * Every id that one record uses to point at another record must resolve. The app resolves these
 * lookups with `Array.find`, so an unresolvable id fails silently at runtime: a dangling
 * `counters` / `attack_chains` id renders as dead text in the sidebar and is skipped by Flow Mode.
 * That is exactly the failure this script exists to turn into a build error.
 *
 * Run: `bun run validate` (exits non-zero on any dangling reference).
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

const DATA_DIR = join(import.meta.dir, "..", "data");
const TECHNIQUE_FILES = ["techniques-common.json", "techniques-gi.json", "techniques-nogi.json"];

interface RawPosition {
	id: string;
	category: string;
}

interface RawTechnique {
	id: string;
	type: string;
	gi_nogi: string;
	from_position: string;
	to_position: string | null;
	counters?: string[];
	attack_chains?: string[];
	video_url?: string;
}

interface RawTransition {
	id: string;
	from_position: string;
	to_position: string;
	technique_ids: string[];
}

interface Violation {
	kind: string;
	source: string;
	field: string;
	danglingId: string;
}

function readJson<T>(file: string): T {
	return JSON.parse(readFileSync(join(DATA_DIR, file), "utf8")) as T;
}

const positions = readJson<RawPosition[]>("positions.json");
const transitions = readJson<RawTransition[]>("transitions.json");
const techniques = TECHNIQUE_FILES.flatMap((f) => readJson<RawTechnique[]>(f));

const positionIds = new Set(positions.map((p) => p.id));
const techniqueIds = new Set(techniques.map((t) => t.id));

const violations: Violation[] = [];

function check(kind: string, source: string, field: string, id: string, known: Set<string>): void {
	if (!known.has(id)) violations.push({ kind, source, field, danglingId: id });
}

// Duplicate ids would make `Array.find` resolve to an arbitrary record.
function checkDuplicates(kind: string, ids: string[]): void {
	const seen = new Set<string>();
	for (const id of ids) {
		if (seen.has(id))
			violations.push({ kind: "duplicate id", source: kind, field: "id", danglingId: id });
		seen.add(id);
	}
}

checkDuplicates(
	"position",
	positions.map((p) => p.id),
);
checkDuplicates(
	"technique",
	techniques.map((t) => t.id),
);
checkDuplicates(
	"transition",
	transitions.map((t) => t.id),
);

for (const t of techniques) {
	check("technique -> position", t.id, "from_position", t.from_position, positionIds);
	if (t.to_position !== null) {
		check("technique -> position", t.id, "to_position", t.to_position, positionIds);
	}
	for (const id of t.counters ?? []) {
		check("technique -> technique", t.id, "counters", id, techniqueIds);
	}
	for (const id of t.attack_chains ?? []) {
		check("technique -> technique", t.id, "attack_chains", id, techniqueIds);
	}
}

for (const tr of transitions) {
	check("transition -> position", tr.id, "from_position", tr.from_position, positionIds);
	check("transition -> position", tr.id, "to_position", tr.to_position, positionIds);
	for (const id of tr.technique_ids) {
		check("transition -> technique", tr.id, "technique_ids", id, techniqueIds);
	}
}

// --- Recount the figures the README quotes, so the docs stay falsifiable. ---
const terminal = techniques.filter((t) => t.to_position === null);
const nonTerminal = techniques.filter((t) => t.to_position !== null);
const referencedByTransition = new Set(transitions.flatMap((tr) => tr.technique_ids));
const orphanTechniques = nonTerminal.filter((t) => !referencedByTransition.has(t.id));
const emptyEdges = transitions.filter((tr) => tr.technique_ids.length === 0);
const carriedEdges = transitions.filter((tr) => tr.technique_ids.length > 0);
const largestBundle = Math.max(...transitions.map((tr) => tr.technique_ids.length));
const withVideo = techniques.filter(
	(t) => typeof t.video_url === "string" && t.video_url.length > 0,
);
const crossRefs = techniques.flatMap((t) => [...(t.counters ?? []), ...(t.attack_chains ?? [])]);

console.log("dataset");
console.log(`  positions                      ${positions.length}`);
console.log(`  techniques                     ${techniques.length}`);
console.log(`  transitions                    ${transitions.length}`);
console.log(`  techniques with a video link   ${withVideo.length} / ${techniques.length}`);
console.log("");
console.log("edges");
console.log(`  terminal techniques            ${terminal.length}`);
console.log(`  non-terminal techniques        ${nonTerminal.length}`);
console.log(`  referenced by a transition     ${referencedByTransition.size}`);
console.log(`  orphan (on no edge)            ${orphanTechniques.length}`);
console.log(`  transitions with 0 techniques  ${emptyEdges.length}`);
console.log(`  transitions carrying >=1       ${carriedEdges.length}`);
console.log(`  largest bundle                 ${largestBundle}`);
console.log("");
console.log("referential integrity");
console.log(`  technique cross-references     ${crossRefs.length} (counters + attack_chains)`);
console.log(`  dangling ids                   ${violations.length}`);

if (violations.length > 0) {
	console.error("\nFAIL: dangling references\n");
	for (const v of violations) {
		console.error(`  [${v.kind}] ${v.source}.${v.field} -> "${v.danglingId}" does not exist`);
	}
	process.exit(1);
}

console.log("\nOK: every id resolves.");
