import { type ResumeContent, resumeContentSchema } from "@resume/schemas";

/** The same document as [`en.ts`](./en.ts), told in Norwegian. Ids match across locales. */
export const resume: ResumeContent = resumeContentSchema.parse({
	accent: "slate",
	profile: {
		firstName: "Mathias",
		lastName: "Kolberg",
		headline: "Frontendutvikler — grensesnitt, bevegelse og designsystemer",
		email: "hei@example.com",
		phone: "+47 400 00 000",
		location: "Oslo, Norge",
		website: "mathiaskolberg.example",
		summary:
			"Jeg bygger laget folk faktisk tar på. Ni år med å gjøre designfiler om til grensesnitt som holder seg raske, lesbare og rolige under ekte trafikk — sist som den teamet spør når en side føles feil, men ingen klarer å si hvorfor.",
	},
	experience: [
		{
			id: "exp-nordlys",
			role: "Senior frontendutvikler",
			company: "Nordlys Studio",
			location: "Oslo",
			startDate: "2022-08",
			endDate: "",
			current: true,
			bullets: [
				"Frontendansvarlig for en ombygging som tok Largest Contentful Paint fra 4,1s til 1,2s og doblet konverteringen på mobil.",
				"Bygde designsystemet tre produktteam leverer på — 40 komponenter, versjonerte tokens, tatt i bruk uten at noen ble pålagt det.",
				"Satte bevegelsesspråket: styrt av scroll, hensyn til redusert bevegelse, og spesifisert slik at designere kan levere timing framfor følelser.",
				"Mentor for to juniorer, og driver frontendgruppa og standarden for kodegjennomgang.",
			],
		},
		{
			id: "exp-havn",
			role: "Frontendutvikler",
			company: "Havn Digital",
			location: "Oslo",
			startDate: "2019-03",
			endDate: "2022-07",
			current: false,
			bullets: [
				"Leverte 20+ kampanjesider og to langlevde produkter for kunder innen handel, energi og offentlig sektor.",
				"Flyttet byråets leveranser over på TypeScript og komponenttesting, noe som omtrent halverte antallet hastefikser etter lansering.",
				"Gjorde universell utforming fra en ettertanke til et krav før lansering — hver leveranse gikk ut på WCAG 2.1 AA.",
			],
		},
		{
			id: "exp-kvist",
			role: "Frontendutvikler",
			company: "Kvist & Co",
			location: "Bergen",
			startDate: "2017-08",
			endDate: "2019-02",
			current: false,
			bullets: [
				"Første frontendansatte. Bygde komponentbiblioteket studioet fortsatt jobber ut fra.",
				"Satt i par med designere hver dag — det er derfra vanen med å prototype rett i nettleseren kommer.",
			],
		},
	],
	education: [
		{
			id: "edu-uio",
			degree: "Bachelor i informatikk — design, bruk, interaksjon",
			school: "Universitetet i Oslo",
			location: "Oslo",
			startDate: "2014-08",
			endDate: "2017-06",
			current: false,
			description:
				"Oppgave om opplevd ytelse: hvorfor en rask side likevel kan føles treg.",
		},
		{
			id: "edu-exchange",
			degree: "Utvekslingssemester — interaksjonsdesign",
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
			name: "Språk",
			items: ["TypeScript", "JavaScript", "HTML", "CSS", "SQL"],
		},
		{
			id: "skill-frameworks",
			name: "Rammeverk",
			items: ["React", "Next.js", "Astro", "Node", "Bun"],
		},
		{
			id: "skill-motion",
			name: "Design og bevegelse",
			items: ["GSAP", "Figma", "Storybook", "Designtokens", "Tailwind"],
		},
		{
			id: "skill-platform",
			name: "Plattform",
			items: ["Vercel", "Cloudflare", "Postgres", "Drizzle", "Turborepo"],
		},
	],
	languages: [
		{ id: "lang-no", name: "Norsk", level: "Morsmål" },
		{ id: "lang-en", name: "Engelsk", level: "Flytende" },
		{ id: "lang-de", name: "Tysk", level: "Samtalenivå" },
	],
	links: [
		{ id: "link-github", label: "GitHub", url: "github.com/mathiasck" },
		{ id: "link-linkedin", label: "LinkedIn", url: "linkedin.com/in/example" },
		{ id: "link-site", label: "Nettside", url: "mathiaskolberg.example" },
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
