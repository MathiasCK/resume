import { isLocale } from "@resume/i18n";
import { notFound } from "next/navigation";
import { About } from "~/components/sections/about";
import { Background } from "~/components/sections/background";
import { Contact } from "~/components/sections/contact";
import { Experience } from "~/components/sections/experience";
import { Hero } from "~/components/sections/hero";
import { SiteHeader } from "~/components/sections/site-header";
import { Skills } from "~/components/sections/skills";
import { Writing } from "~/components/sections/writing";
import { resumeFor } from "~/data/resume";

/**
 * The locale travels down as a prop rather than being read back out of the
 * request: it is already in the URL, which is what lets both languages be
 * prerendered under `cacheComponents`.
 */
export const HomePage = async ({ params }: PageProps<"/[locale]">) => {
	const { locale } = await params;

	if (!isLocale(locale)) notFound();

	const { profile } = resumeFor(locale);
	const name = [profile.firstName, profile.lastName].filter(Boolean).join(" ");

	return (
		<>
			<SiteHeader name={name} />

			<main className="flex-1">
				<Hero name={name} />
				<About locale={locale} />
				<Experience locale={locale} />
				<Skills locale={locale} />
				<Background locale={locale} />
				<Writing locale={locale} />
			</main>

			<Contact locale={locale} />
		</>
	);
};
