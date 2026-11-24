import type { Locale } from "@resume/i18n";
import { RESUME_TEXT } from "@resume/schemas";
import { formatRange } from "@resume/utils";
import { getTranslations } from "next-intl/server";
import { LanguageBar } from "~/components/ui/language-bar";
import { Reveal } from "~/components/ui/reveal";
import { Section } from "~/components/ui/section";
import { getContent } from "~/lib/content";

/**
 * How much of a bar a stated level fills, in either language. Anything
 * unrecognised reads as solid rather than as zero.
 */
const LEVELS: Record<string, number> = {
	native: 1,
	morsmål: 1,
	fluent: 0.85,
	flytende: 0.85,
	professional: 0.7,
	profesjonelt: 0.7,
	conversational: 0.5,
	samtalenivå: 0.5,
	basic: 0.3,
	grunnleggende: 0.3,
};

export const Background = async ({
	locale,
	index,
}: {
	locale: Locale;
	index: string;
}) => {
	const t = await getTranslations({ locale, namespace: "background" });
	const { resume } = await getContent(locale);
	const education = resume?.education ?? [];
	const languages = resume?.languages ?? [];
	const { dateLocale, present } = RESUME_TEXT[locale];

	return (
		<Section
			id="background"
			index={index}
			label={t("label")}
			title={t("title")}
		>
			<div className="grid gap-12 sm:grid-cols-2 sm:gap-10">
				<div>
					<h3 className="font-mono text-muted-foreground text-xs uppercase tracking-[0.14em]">
						{t("education")}
					</h3>

					<ol className="mt-6 flex flex-col gap-8">
						{education.map((entry) => (
							<li key={entry.id}>
								<Reveal>
									<p className="font-mono text-muted-foreground text-xs uppercase tracking-[0.1em]">
										{formatRange(
											entry.startDate,
											entry.endDate,
											entry.current,
											{
												locale: dateLocale,
												present,
											},
										)}
									</p>
									<h4 className="mt-2 text-pretty font-medium text-lg leading-snug tracking-[-0.01em]">
										{entry.degree}
									</h4>
									<p className="mt-1 text-muted-foreground text-sm">
										{[entry.school, entry.location].filter(Boolean).join(" · ")}
									</p>
									{Boolean(entry.description) && (
										<p className="mt-2 text-pretty text-muted-foreground text-sm leading-relaxed">
											{entry.description}
										</p>
									)}
								</Reveal>
							</li>
						))}
					</ol>
				</div>

				<div>
					<h3 className="font-mono text-muted-foreground text-xs uppercase tracking-[0.14em]">
						{t("languages")}
					</h3>

					<ul className="mt-6 flex flex-col gap-6">
						{languages.map((language) => (
							<li key={language.id}>
								<Reveal>
									<div className="flex items-baseline justify-between gap-4">
										<span className="font-medium">{language.name}</span>
										<span className="text-muted-foreground text-sm">
											{language.level}
										</span>
									</div>
									<LanguageBar
										fill={LEVELS[language.level.toLowerCase()] ?? 1}
									/>
								</Reveal>
							</li>
						))}
					</ul>
				</div>
			</div>
		</Section>
	);
};
