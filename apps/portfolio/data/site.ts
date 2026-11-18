/**
 * The parts of the page that are the same in every language — addresses, not
 * copy. Everything readable lives in `messages/{locale}.json`.
 */
export const nav = [
	{ href: "#about", key: "about" },
	{ href: "#experience", key: "experience" },
	{ href: "#skills", key: "skills" },
	{ href: "#writing", key: "writing" },
	{ href: "#contact", key: "contact" },
] as const;

export const socials = [
	{ label: "GitHub", href: "https://github.com/mathiasck" },
	{ label: "LinkedIn", href: "https://www.linkedin.com/in/example" },
	{ label: "Bluesky", href: "https://bsky.app/profile/example" },
] as const;
