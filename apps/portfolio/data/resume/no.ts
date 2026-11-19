import { type ResumeContent, resumeContentSchema } from "@resume/schemas";

/** The same CV as [`en.ts`](./en.ts), in Norwegian. Ids match across locales. */
export const resume: ResumeContent = resumeContentSchema.parse({
	accent: "slate",
	profile: {
		firstName: "Mathias",
		lastName: "Kolberg",
		headline:
			"Fullstackutvikler — netthandel, integrasjoner og nettbutikkene foran dem",
		email: "mathias.ck2000@gmail.com",
		phone: "+47 476 84 559",
		location: "Oslo, Norge",
		website: "github.com/MathiasCK",
		summary:
			"Fullstackutvikler og teknisk rådgiver i TRY Dig, med moderne e-commerce som felt — nettbutikker, tredjepartsintegrasjoner og CMS-implementasjoner. Hovedsakelig TypeScript på Next.js, Bun og Cloudflare, med Centra og Shopify som produktbackend og Storyblok og Sanity for innhold.",
	},
	experience: [
		{
			id: "exp-try",
			role: "Fullstackutvikler og teknisk rådgiver",
			company: "TRY Dig",
			location: "Oslo",
			startDate: "2025-08",
			endDate: "",
			current: true,
			bullets: [
				"Utvikler moderne e-commerce-løsninger som en del av TRY Digital, etter TRYs oppkjøp av Frend — frontend, backend, integrasjoner og CMS.",
				"Jobber hovedsakelig i TypeScript: Next.js i frontend, Bun, Node og Cloudflare i backend, Centra og Shopify som produktbackend, Storyblok og Sanity for innhold.",
				"Bygger integrasjonene handelen faktisk går på — Adyen, Ingrid og Kustom (tidligere Klarna Checkout) til betaling og levering, GTM, PostHog, GA4 og Klaviyo til tracking.",
				"Rådgir like mye som jeg utvikler: teknisk rådgivning på Algolia og Klaviyo, og tett, ukentlig oppfølging med kundene.",
				"Har fått en mer hybrid rolle — større eierskap til prosjekter, koordinering av leveranser, og løsninger på problemstillinger som krever at man ser helheten i systemet.",
			],
		},
		{
			id: "exp-emeline",
			role: "Utvikler",
			company: "Emeline Essentials",
			location: "Oslo",
			startDate: "2026-01",
			endDate: "",
			current: true,
			bullets: [
				"Er med på å utvikle emeline.no på fritiden — en Shopify-butikk bygget på Bun og Next.js.",
			],
		},
		{
			id: "exp-frend",
			role: "Fullstackutvikler",
			company: "Frend Ecommerce",
			location: "Oslo",
			startDate: "2024-08",
			endDate: "2025-08",
			current: false,
			bullets: [
				"Kom inn i et tett team som bygget moderne e-commerce-løsninger, og bidro på tvers av frontend, backend, integrasjoner og CMS.",
				"Jobbet tett med designere og utviklere på nettbutikker og tjenestene bak dem — det er her spesialiseringen mot e-handel kommer fra.",
			],
		},
		{
			id: "exp-legalis",
			role: "Utvikler",
			company: "Advokatfirmaet Legalis",
			location: "Oslo",
			startDate: "2023-08",
			endDate: "2024-08",
			current: false,
			bullets: [
				"Ansvarlig for utvikling og drift av firmaets webplattformer, blant annet advokatchatten.no og kontrakt.legalis.no.",
				"Hadde stillingen ved siden av en bachelorgrad på fulltid.",
			],
		},
		{
			id: "exp-neptune",
			role: "Utvikler (internship)",
			company: "Neptune Software",
			location: "Oslo",
			startDate: "2022-03",
			endDate: "2022-12",
			current: false,
			bullets: [
				"Kom inn som fullstackutvikler rett fra SALTs fullstack-bootcamp i JavaScript.",
			],
		},
	],
	education: [
		{
			id: "edu-oslomet",
			degree: "Bachelor i informasjonsteknologi",
			school: "OsloMet — storbyuniversitetet",
			location: "Oslo",
			startDate: "2020-08",
			endDate: "2024-06",
			current: false,
			description: "",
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
				"En av rundt 30 studenter plukket ut blant over 1000 søkere. 500 kodetimer med mob-programmering, ukentlige demoer og kodetester man måtte bestå for å fullføre.",
		},
	],
	skills: [
		{
			id: "skill-languages",
			name: "Språk",
			items: ["TypeScript", "JavaScript", "SQL", "HTML", "CSS"],
		},
		{
			id: "skill-frameworks",
			name: "Rammeverk og runtime",
			items: ["Next.js", "React", "Node.js", "Bun"],
		},
		{
			id: "skill-commerce",
			name: "Handel og CMS",
			items: ["Centra", "Shopify", "Storyblok", "Sanity"],
		},
		{
			id: "skill-integrations",
			name: "Integrasjoner",
			items: ["Algolia", "Klaviyo", "Adyen", "Ingrid", "Kustom"],
		},
		{
			id: "skill-platform",
			name: "Plattform og data",
			items: ["Cloudflare", "Postgres", "Git", "GTM", "PostHog", "GA4"],
		},
	],
	languages: [
		{ id: "lang-no", name: "Norsk", level: "Morsmål" },
		{ id: "lang-en", name: "Engelsk", level: "Flytende" },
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
	// Referanselisten fra CV-en publiseres bevisst ikke — det er andre
	// menneskers telefonnumre og e-postadresser.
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
