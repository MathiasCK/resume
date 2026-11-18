import { Font } from "@react-pdf/renderer";

let registered = false;

/**
 * In the browser the files are fetched from `public/`; under Node (scripts,
 * or a future server-side export) react-pdf reads them straight off disk.
 */
const base =
	typeof window === "undefined" ? `${process.cwd()}/public/fonts` : "/fonts";

/**
 * Registers Inter once per browser session. The files are served from
 * `public/fonts` so the renderer never reaches out to a third-party CDN —
 * a missing font there would silently fall back to Helvetica mid-document.
 */
export const registerFonts = () => {
	if (registered) return;

	Font.register({
		family: "Inter",
		fonts: [
			{ src: `${base}/Inter-400.ttf`, fontWeight: 400 },
			{ src: `${base}/Inter-500.ttf`, fontWeight: 500 },
			{ src: `${base}/Inter-600.ttf`, fontWeight: 600 },
			{ src: `${base}/Inter-700.ttf`, fontWeight: 700 },
		],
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
