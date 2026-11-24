/** Cache tag for one language's content — must match the builder's. */
export const contentTag = (locale: string) => `content:${locale}`;

/**
 * The page in reading order. The hero and the contact footer are fixed
 * bookends; everything between them is ordered by the CMS.
 */
export const SECTION_IDS = [
	"about",
	"experience",
	"skills",
	"background",
	"projects",
] as const;
