/**
 * Muted accents for the templates. `color` is used for section headings and
 * bullets, `rule` for hairlines and the photo ring — enough to lift the page
 * without turning a CV into a brochure, and dark enough to stay readable
 * printed in greyscale.
 */
export const ACCENTS = {
	slate: { label: "Slate", color: "#334155", rule: "#cbd5e1" },
	navy: { label: "Navy", color: "#1e3a5f", rule: "#c3d0e0" },
	teal: { label: "Teal", color: "#0f766e", rule: "#b3dbd6" },
	forest: { label: "Forest", color: "#166534", rule: "#bfd9c6" },
	burgundy: { label: "Burgundy", color: "#7c2d3a", rule: "#e0c3c8" },
	bronze: { label: "Bronze", color: "#854d0e", rule: "#e4d2b0" },
} as const;

export type AccentId = keyof typeof ACCENTS;

export const ACCENT_IDS = Object.keys(ACCENTS) as AccentId[];

export const accentOf = (id: string) =>
	ACCENTS[id as AccentId] ?? ACCENTS.slate;
