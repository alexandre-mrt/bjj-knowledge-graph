import type * as d3 from "d3";

// === Data types (mapped from snake_case JSON) ===

export interface Position {
	id: string;
	name: string;
	category: PositionCategory;
	description?: string;
	gi: boolean;
	noGi: boolean;
	dominance?: string;
}

export type PositionCategory = "standing" | "top" | "bottom" | "leg_lock" | "transitional";

export interface Technique {
	id: string;
	name: string;
	type: TechniqueType;
	fromPosition: string;
	toPosition?: string;
	description?: string;
	famousFor?: string;
	gi: boolean;
	noGi: boolean;
	difficulty?: string;
	style?: string;
	counters?: string[];
	attackChains?: string[];
	videoKeywords?: string;
	videoUrl?: string;
	giNogi: string;
}

export type TechniqueType = "submission" | "sweep" | "escape" | "pass" | "takedown" | "transition";

export interface Transition {
	id: string;
	from: string;
	to: string;
	techniqueIds: string[];
	primaryType?: string;
	giNogi?: string;
	bidirectional?: boolean;
}

export interface GraphData {
	positions: Position[];
	techniques: Technique[];
	transitions: Transition[];
}

// === Graph node/link types for D3 ===

export interface GraphNode extends d3.SimulationNodeDatum {
	id: string;
	name: string;
	category: PositionCategory;
	description?: string;
	gi: boolean;
	noGi: boolean;
	dominance?: string;
	techniqueCount: number;
	radius: number;
}

export interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
	id: string;
	sourceId: string;
	targetId: string;
	primaryType: string;
	techniqueIds: string[];
	giNogi?: string;
	bidirectional?: boolean;
	techniqueCount: number;
}

// === Filter state ===

export type GiNogiMode = "gi" | "nogi" | "both";

export interface ActiveFilters {
	giNogiMode: GiNogiMode;
	types: Set<TechniqueType>;
}

// === Layout ===

export type LayoutMode = "force" | "hierarchical";

// === Color constants ===

export const CATEGORY_COLORS: Record<PositionCategory, string> = {
	standing: "#ffffff",
	top: "#f59e0b",
	bottom: "#06b6d4",
	leg_lock: "#ef4444",
	transitional: "#9ca3af",
};

export const TYPE_COLORS: Record<string, string> = {
	submission: "#ef4444",
	sweep: "#3b82f6",
	escape: "#22c55e",
	pass: "#eab308",
	takedown: "#a855f7",
	transition: "#9ca3af",
};

export const DIFFICULTY_COLORS: Readonly<Record<string, string>> = {
	beginner: "#22c55e",
	intermediate: "#eab308",
	advanced: "#ef4444",
};

// === Theme ===

export const THEME = {
	bg: "#1a1a2e",
	surface: "#16213e",
	primary: "#0f3460",
	accent: "#e94560",
	text: "#e0e0e0",
	textMuted: "#8892b0",
	dimOpacity: 0.15,
	hoverOpacity: 0.7,
} as const;

// === Callback types ===

export type OnNodeClick = (nodeId: string) => void;
export type OnFilterChange = (filters: ActiveFilters) => void;
export type OnSearchSelect = (id: string, kind: "position" | "technique") => void;

// === Notes ===

export interface TechniqueNote {
	text: string;
	timestamp: number;
}

export type NotesStore = Record<string, TechniqueNote>;

// === Shared utilities ===

const ESC_MAP: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
	"'": "&#39;",
};

export function escapeHtml(s: string): string {
	return s.replace(/[&<>"']/g, (ch) => ESC_MAP[ch] ?? ch);
}

export function capitalize(s: string): string {
	return s.charAt(0).toUpperCase() + s.slice(1);
}
