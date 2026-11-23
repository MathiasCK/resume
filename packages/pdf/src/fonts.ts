import { Font } from "@react-pdf/renderer";

/** The weights the templates actually ask for. */
export const FONT_WEIGHTS = [400, 500, 600, 700] as const;

export type FontWeight = (typeof FONT_WEIGHTS)[number];

/** Where each weight's TTF lives: a URL, a path on disk, or a data URL. */
export type FontSources = Record<FontWeight, string>;

/**
 * The browser default — the files the builder serves from `public/fonts`, so
 * the renderer never reaches out to a third-party CDN. A missing font there
 * would silently fall back to Helvetica mid-document.
 */
export const WEB_FONT_SOURCES: FontSources = {
	400: "/fonts/Inter-400.ttf",
	500: "/fonts/Inter-500.ttf",
	600: "/fonts/Inter-600.ttf",
	700: "/fonts/Inter-700.ttf",
};

let registered = false;

/**
 * Registers Inter once per process. Call this before rendering a document —
 * the templates deliberately do not register on import, because a server has
 * to hand in its own sources: in a serverless function `public/` is not on
 * disk, so the CV route passes data URLs instead of these paths.
 */
export const registerFonts = (sources: FontSources = WEB_FONT_SOURCES) => {
	if (registered) return;

	Font.register({
		family: "Inter",
		fonts: FONT_WEIGHTS.map((fontWeight) => ({
			src: sources[fontWeight],
			fontWeight,
		})),
	});

	// Hyphenating a CV reads as a typo — keep words whole.
	Font.registerHyphenationCallback((word) => [word]);

	registered = true;
};

export const COLORS = {
	text: "#111827",
	muted: "#6b7280",
	rule: "#e5e7eb",
	accent: "#111827",
} as const;
