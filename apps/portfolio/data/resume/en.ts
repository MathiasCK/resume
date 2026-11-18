import { type ResumeContent, resumeContentSchema } from "@resume/schemas";

/**
 * Placeholder content, in English. Ids are literals rather than `newId()` so the
 * server and the client agree on them, and the same ids appear in every locale
 * so an entry is the same entry whichever language you read it in.
 */
export const resume: ResumeContent = resumeContentSchema.parse({
	accent: "slate",
	profile: {
		firstName: "Mathias",
		lastName: "Kolberg",
		headline: "Frontend engineer — interfaces, motion and design systems",
		email: "hei@example.com",
		phone: "+47 400 00 000",
		location: "Oslo, Norway",
		website: "mathiaskolberg.example",
		summary:
			"I build the layer people actually touch. Nine years of turning design files into interfaces that stay fast, legible and calm under real traffic — most recently as the person a team asks when a page feels wrong but nobody can say why.",
	},
	experience: [
		{
			id: "exp-nordlys",
			role: "Senior Frontend Engineer",
			company: "Nordlys Studio",
			location: "Oslo",
			startDate: "2022-08",
			endDate: "",
			current: true,
			bullets: [
				"Lead frontend on a rebuild that cut Largest Contentful Paint from 4.1s to 1.2s and doubled mobile conversion.",
				"Built the design system three product teams ship on — 40 components, versioned tokens, adopted without a mandate.",
				"Set the motion language: scroll-driven, reduced-motion aware, and specified so designers can hand over timing rather than vibes.",
				"Mentor two juniors; run the frontend guild and its review standards.",
			],
		},
		{
			id: "exp-havn",
			role: "Frontend Engineer",
			company: "Havn Digital",
			location: "Oslo",
			startDate: "2019-03",
			endDate: "2022-07",
			current: false,
			bullets: [
				"Shipped 20+ campaign sites and two long-lived products for clients in retail, energy and public sector.",
				"Moved the agency's delivery stack to TypeScript and component testing, which took post-launch hotfixes down by roughly half.",
				"Took accessibility from an afterthought to a release gate — every handover left at WCAG 2.1 AA.",
			],
		},
		{
			id: "exp-kvist",
			role: "Frontend Developer",
			company: "Kvist & Co",
			location: "Bergen",
			startDate: "2017-08",
			endDate: "2019-02",
			current: false,
			bullets: [
				"First frontend hire. Built the component library the studio still works from.",
				"Paired with designers daily, which is where the habit of prototyping in the browser came from.",
			],
		},
	],
	education: [
		{
			id: "edu-uio",
			degree: "BSc Informatics — Design, Use, Interaction",
			school: "University of Oslo",
			location: "Oslo",
			startDate: "2014-08",
			endDate: "2017-06",
			current: false,
			description:
				"Thesis on perceived performance: why a fast page can still feel slow.",
		},
		{
			id: "edu-exchange",
			degree: "Exchange semester — Interaction Design",
			school: "TU Delft",
			location: "Delft",
			startDate: "2016-01",
			endDate: "2016-06",
			current: false,
			description: "",
		},
	],
	skills: [
		{
			id: "skill-languages",
			name: "Languages",
			items: ["TypeScript", "JavaScript", "HTML", "CSS", "SQL"],
		},
		{
			id: "skill-frameworks",
			name: "Frameworks",
			items: ["React", "Next.js", "Astro", "Node", "Bun"],
		},
		{
			id: "skill-motion",
			name: "Design & motion",
			items: ["GSAP", "Figma", "Storybook", "Design tokens", "Tailwind"],
		},
		{
			id: "skill-platform",
			name: "Platform",
			items: ["Vercel", "Cloudflare", "Postgres", "Drizzle", "Turborepo"],
		},
	],
	languages: [
		{ id: "lang-no", name: "Norwegian", level: "Native" },
		{ id: "lang-en", name: "English", level: "Fluent" },
		{ id: "lang-de", name: "German", level: "Conversational" },
	],
	links: [
		{ id: "link-github", label: "GitHub", url: "github.com/mathiasck" },
		{ id: "link-linkedin", label: "LinkedIn", url: "linkedin.com/in/example" },
		{ id: "link-site", label: "Website", url: "mathiaskolberg.example" },
	],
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
