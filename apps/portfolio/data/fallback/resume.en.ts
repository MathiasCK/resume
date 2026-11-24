import { type ResumeContent, resumeContentSchema } from "@resume/schemas";

/**
 * The CV, in English. Ids are literals rather than `newId()` so the server and
 * the client agree on them, and the same ids appear in every locale so an entry
 * is the same entry whichever language you read it in.
 */
export const resume: ResumeContent = resumeContentSchema.parse({
	accent: "slate",
	profile: {
		firstName: "Mathias",
		lastName: "Kolberg",
		headline:
			"Fullstack developer — e-commerce, integrations and the storefronts in front of them",
		email: "mathias.ck2000@gmail.com",
		phone: "+47 476 84 559",
		location: "Oslo, Norway",
		website: "github.com/MathiasCK",
		summary:
			"Fullstack developer and technical advisor at TRY Dig, working on modern e-commerce — storefronts, third-party integrations and CMS implementations. Mostly TypeScript on Next.js, Bun and Cloudflare, with Centra and Shopify for commerce and Storyblok and Sanity for content.",
	},
	experience: [
		{
			id: "exp-try",
			role: "Fullstack developer & technical advisor",
			company: "TRY Dig",
			location: "Oslo",
			startDate: "2025-08",
			endDate: "",
			current: true,
			bullets: [
				"Build modern e-commerce as part of TRY Digital, following TRY's acquisition of Frend — frontend, backend, third-party integrations and CMS implementations.",
				"Work primarily in TypeScript: Next.js on the frontend, Bun, Node and Cloudflare on the backend, Centra and Shopify as product backends, Storyblok and Sanity for content.",
				"Build the integrations commerce actually runs on — Adyen, Ingrid and Kustom (formerly Klarna Checkout) for payment and delivery, GTM, PostHog, GA4 and Klaviyo for tracking.",
				"Advise as much as I build: technical guidance on Algolia and Klaviyo, and close weekly follow-up with clients on where their setup goes next.",
				"Moved into a more hybrid role — larger ownership of projects, coordinating deliveries, and solving the problems that only make sense once you can see the whole system.",
			],
		},
		{
			id: "exp-emeline",
			role: "Developer",
			company: "Emeline Essentials",
			location: "Oslo",
			startDate: "2026-01",
			endDate: "",
			current: true,
			bullets: [
				"Develop emeline.no in my own time — a Shopify store built on Bun and Next.js.",
			],
		},
		{
			id: "exp-frend",
			role: "Fullstack developer",
			company: "Frend Ecommerce",
			location: "Oslo",
			startDate: "2024-08",
			endDate: "2025-08",
			current: false,
			bullets: [
				"Joined a close-knit team building modern e-commerce solutions, contributing across frontend, backend, integrations and CMS.",
				"Worked alongside designers and developers on storefronts and the services behind them, which is where the e-commerce specialism came from.",
			],
		},
		{
			id: "exp-legalis",
			role: "Developer",
			company: "Advokatfirmaet Legalis",
			location: "Oslo",
			startDate: "2023-08",
			endDate: "2024-08",
			current: false,
			bullets: [
				"Responsible for developing and maintaining the firm's web platforms, including advokatchatten.no and kontrakt.legalis.no.",
				"Held the role alongside a full-time bachelor's degree.",
			],
		},
		{
			id: "exp-neptune",
			role: "Developer (internship)",
			company: "Neptune Software",
			location: "Oslo",
			startDate: "2022-03",
			endDate: "2022-12",
			current: false,
			bullets: [
				"Joined as a full-stack developer straight out of SALT's full-stack JavaScript bootcamp.",
			],
		},
	],
	education: [
		{
			id: "edu-oslomet",
			degree: "BSc Information Technology",
			school: "Oslo Metropolitan University",
			location: "Oslo",
			startDate: "2020-08",
			endDate: "2024-06",
			current: false,
			description:
				"Full-time degree with a year out: the full-stack programme at School of Applied Technology in Stockholm, followed by a developer internship at Neptune Software. Returned to finish the degree while working as a developer at Advokatfirmaet Legalis.",
		},
		{
			id: "edu-salt",
			degree: "Full Stack Developer",
			school: "School of Applied Technology <salt/>",
			location: "Stockholm",
			startDate: "2021-09",
			endDate: "2021-12",
			current: false,
			description:
				"One of roughly 30 students picked from over 1000 applicants. 500 coding hours of mob programming, weekly demos and coding tests you had to pass to graduate.",
		},
	],
	skills: [
		{
			id: "skill-languages",
			name: "Languages",
			items: ["TypeScript", "JavaScript", "SQL", "HTML", "CSS"],
		},
		{
			id: "skill-frameworks",
			name: "Frameworks & runtime",
			items: ["Next.js", "React", "Node.js", "Bun"],
		},
		{
			id: "skill-commerce",
			name: "Commerce & CMS",
			items: ["Centra", "Shopify", "Storyblok", "Sanity"],
		},
		{
			id: "skill-integrations",
			name: "Integrations",
			items: ["Algolia", "Klaviyo", "Adyen", "Ingrid", "Kustom"],
		},
		{
			id: "skill-platform",
			name: "Platform & data",
			items: ["Cloudflare", "Postgres", "Git", "GTM", "PostHog", "GA4"],
		},
	],
	languages: [
		{ id: "lang-no", name: "Norwegian", level: "Native" },
		{ id: "lang-en", name: "English", level: "Fluent" },
	],
	links: [
		{ id: "link-github", label: "GitHub", url: "github.com/MathiasCK" },
		{
			id: "link-linkedin",
			label: "LinkedIn",
			url: "linkedin.com/in/mathias-kolberg-094272197",
		},
		{
			id: "link-instagram",
			label: "Instagram",
			url: "instagram.com/mathias_kolberg",
		},
	],
	// The reference list from the CV is deliberately not published — those are
	// other people's phone numbers and email addresses.
	referencesOnRequest: true,
	sectionOrder: [
		"experience",
		"skills",
		"education",
		"languages",
		"links",
		"references",
	],
});
