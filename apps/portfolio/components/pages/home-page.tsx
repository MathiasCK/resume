import { isLocale } from "@resume/i18n";
import { notFound } from "next/navigation";
import { About } from "~/components/sections/about";
import { Background } from "~/components/sections/background";
import { Contact } from "~/components/sections/contact";
import { Experience } from "~/components/sections/experience";
import { Hero } from "~/components/sections/hero";
import { SiteHeader } from "~/components/sections/site-header";
import { Skills } from "~/components/sections/skills";
import { resumeFor } from "~/data/resume";

const HERO_STACK_GROUPS = ["skill-frameworks", "skill-commerce"];

/**
 * The locale travels down as a prop rather than being read back out of the
 * request: it is already in the URL, which is what lets both languages be
 * prerendered under `cacheComponents`.
 */
export const HomePage = async ({ params }: PageProps<"/[locale]">) => {
	const { locale } = await params;

	if (!isLocale(locale)) notFound();

	const { profile, skills } = resumeFor(locale);
	const name = [profile.firstName, profile.lastName].filter(Boolean).join(" ");

	// What the hero cycles through — the headline tools only. The full list is
	// three sections down, and a ticker nobody waits out says nothing. Taken off
	// the CV's own groups so the hero can never advertise something it doesn't.
	const stack = skills
		.filter((group) => HERO_STACK_GROUPS.includes(group.id))
		.flatMap((group) => group.items);

	return (
		<>
			<SiteHeader name={name} />

			<main className="flex-1">
				<Hero name={name} stack={stack} />
				<About locale={locale} />
				<Experience locale={locale} />
				<Skills locale={locale} />
				<Background locale={locale} />
			</main>

			<Contact locale={locale} />
		</>
	);
};
