/** Cache tag for one language's content — must match the builder's. */
export const contentTag = (locale: string) => `content:${locale}`;

/**
 * The page in reading order. The hero and the contact footer are fixed
 * bookends, so they aren't listed.
 *
 * This is layout, not content, which is why it lives here rather than in the
 * CMS: a section appears when the library has something to put in it, so
 * there is no switch that can disagree with what was actually entered.
 */
export const SECTION_IDS = [
	"about",
	"experience",
	"skills",
	"background",
	"hobbies",
	"projects",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];
