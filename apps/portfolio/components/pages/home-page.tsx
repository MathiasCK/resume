import { isLocale } from "@resume/i18n";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { About } from "~/components/sections/about";
import { Background } from "~/components/sections/background";
import { Contact } from "~/components/sections/contact";
import { Experience } from "~/components/sections/experience";
import { Hero } from "~/components/sections/hero";
import { Hobbies } from "~/components/sections/hobbies";
import { Projects } from "~/components/sections/projects";
import { SiteHeader } from "~/components/sections/site-header";
import { Skills } from "~/components/sections/skills";
import { SECTION_IDS, type SectionId } from "~/lib/constants";
import { getContent } from "~/lib/content";

type SectionProps = { locale: "en" | "no"; index: string };

const SECTIONS: Record<SectionId, ComponentType<SectionProps>> = {
	about: About,
	experience: Experience,
	skills: Skills,
	background: Background,
	hobbies: Hobbies,
	projects: Projects,
};

/**
 * The locale travels down as a prop rather than being read back out of the
 * request: it is already in the URL, which is what lets both languages be
 * prerendered under `cacheComponents`.
 */
export const HomePage = async ({ params }: PageProps<"/[locale]">) => {
	const { locale } = await params;

	if (!isLocale(locale)) notFound();

	const {
		experience,
		education,
		skills,
		languages,
		hobbies,
		site,
		projects,
		cvUrl,
	} = await getContent(locale);

	const { profile } = site;
	const name = [profile.firstName, profile.lastName].filter(Boolean).join(" ");

	// What the hero cycles through — the headline tools only. The full list is
	// a section or two down, and a ticker nobody waits out says nothing. Taken
	// off the library's leading skill groups rather than by id, so the hero can
	// never advertise something the page doesn't also list, and re-creating a
	// group can't quietly empty it.
	const stack = skills.slice(0, 2).flatMap((group) => group.items);

	// Having content is the only thing that puts a section on the page. There
	// is no visibility switch to contradict the library: empty the Skills tab
	// and the Skills section goes, fill it and it comes back.
	const hasContent: Record<SectionId, boolean> = {
		about: true,
		experience: experience.length > 0,
		skills: skills.length > 0,
		background: education.length > 0 || languages.length > 0,
		// The one section that needs more than content to appear: hobbies belong
		// on a CV by default and on a portfolio only if asked for.
		hobbies: site.showHobbies && hobbies.length > 0,
		projects: projects.length > 0,
	};

	const visible = SECTION_IDS.filter((id) => hasContent[id]);

	return (
		<>
			<SiteHeader name={name} cvUrl={cvUrl} nav={visible} />

			<main className="flex-1">
				<Hero name={name} stack={stack} available={site.available} />

				{visible.map((id, position) => {
					const Section = SECTIONS[id];

					// The rail's marker counts the sections that actually rendered, so
					// an empty one never leaves a gap in the numbering.
					return (
						<Section
							key={id}
							locale={locale}
							index={String(position + 1).padStart(2, "0")}
						/>
					);
				})}
			</main>

			<Contact
				locale={locale}
				index={String(visible.length + 1).padStart(2, "0")}
			/>
		</>
	);
};
