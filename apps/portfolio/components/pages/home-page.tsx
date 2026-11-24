import { isLocale } from "@resume/i18n";
import type { PortfolioSection } from "@resume/schemas";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { About } from "~/components/sections/about";
import { Background } from "~/components/sections/background";
import { Contact } from "~/components/sections/contact";
import { Experience } from "~/components/sections/experience";
import { Hero } from "~/components/sections/hero";
import { Projects } from "~/components/sections/projects";
import { SiteHeader } from "~/components/sections/site-header";
import { Skills } from "~/components/sections/skills";
import { getContent } from "~/lib/content";

const HERO_STACK_GROUPS = ["skill-frameworks", "skill-commerce"];

type SectionProps = { locale: "en" | "no"; index: string };

const SECTIONS: Record<PortfolioSection, ComponentType<SectionProps>> = {
	about: About,
	experience: Experience,
	skills: Skills,
	background: Background,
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

	const { resume, site, projects, cvUrl } = await getContent(locale);
	const profile = resume?.profile;
	const name = [profile?.firstName, profile?.lastName]
		.filter(Boolean)
		.join(" ");

	// What the hero cycles through — the headline tools only. The full list is
	// three sections down, and a ticker nobody waits out says nothing. Taken off
	// the CV's own groups so the hero can never advertise something it doesn't.
	const stack = (resume?.skills ?? [])
		.filter((group) => HERO_STACK_GROUPS.includes(group.id))
		.flatMap((group) => group.items);

	// A section with nothing in it is dropped here rather than rendering an
	// empty heading — which is what keeps Projects off the page until one is
	// live, without needing the switch under Site to be flipped as well.
	const hasContent: Record<PortfolioSection, boolean> = {
		about: true,
		experience: Boolean(resume?.experience.length),
		skills: Boolean(resume?.skills.length),
		background: Boolean(resume?.education.length || resume?.languages.length),
		projects: projects.length > 0,
	};

	const visible = site.sections.filter(
		(section) => section.visible && hasContent[section.id],
	);

	return (
		<>
			<SiteHeader
				name={name}
				cvUrl={cvUrl}
				nav={visible
					.filter((section) => section.inNav)
					.map((section) => section.id)}
			/>

			<main className="flex-1">
				<Hero name={name} stack={stack} available={site.available} />

				{visible.map((section, position) => {
					const Section = SECTIONS[section.id];

					// The rail's marker counts the sections that actually rendered, so
					// reordering or hiding one never leaves a gap in the numbering.
					return (
						<Section
							key={section.id}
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
