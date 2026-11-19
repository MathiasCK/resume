/**
 * The parts of the page that are the same in every language — addresses, not
 * copy. Everything readable lives in `messages/{locale}.json`.
 */
export const nav = [
	{ href: "#about", key: "about" },
	{ href: "#experience", key: "experience" },
	{ href: "#skills", key: "skills" },
	{ href: "#contact", key: "contact" },
] as const;

export const socials = [
	{ label: "GitHub", href: "https://github.com/MathiasCK" },
	{
		label: "LinkedIn",
		href: "https://www.linkedin.com/in/mathias-kolberg-094272197/",
	},
	{ label: "Instagram", href: "https://instagram.com/mathias_kolberg" },
] as const;
