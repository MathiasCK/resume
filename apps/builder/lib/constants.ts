export const PHOTOS_QUERY_KEY = "photos";

/** Debounce before an edit is persisted, in ms. */
export const AUTOSAVE_DELAY = 800;

/** Debounce before the live preview re-renders the PDF, in ms. */
export const PREVIEW_DELAY = 400;

/* -------------------------------------------------------------------------- */
/*                                     CMS                                    */
/* -------------------------------------------------------------------------- */

/** The only `setting` key so far — everything the portfolio needs that isn't copy. */
export const SITE_KEY = "site";

export const MESSAGES_KEY = "messages";

export const PROJECTS_KEY = "projects";

/** Cache tag for one language's assembled public payload, both apps. */
export const contentTag = (locale: string) => `content:${locale}`;

export const messagesTag = (locale: string) => `messages:${locale}`;

export const settingTag = (key: string) => `setting:${key}`;

export const PROJECTS_TAG = "projects";

export const LIBRARY_QUERY_KEY = "library";

/** Cache tag for the career library — the portfolio renders straight off it. */
export const LIBRARY_TAG = "library";
