import type { Locale } from "@resume/i18n";
import { RESUME_TEXT } from "@resume/schemas";
import { formatRange } from "@resume/utils";
import { getTranslations } from "next-intl/server";
import { Reveal } from "~/components/ui/reveal";
import { Section } from "~/components/ui/section";
import { TimelineRail } from "~/components/ui/timeline-rail";
import { getContent } from "~/lib/content";

export const Experience = async ({
	locale,
	index,
}: {
	locale: Locale;
	index: string;
}) => {
	const t = await getTranslations({ locale, namespace: "experience" });
	const { resume } = await getContent(locale);
	const experience = resume?.experience ?? [];

	// The same words the PDF prints, so a date never reads differently there.
	const { dateLocale, present } = RESUME_TEXT[locale];

	return (
		<Section
			id="experience"
			index={index}
			label={t("label")}
			title={t("title")}
		>
			<div className="relative pl-8">
				<TimelineRail />

				<ol className="flex flex-col gap-14">
					{experience.map((entry) => (
						<li key={entry.id} className="relative">
							<span
								aria-hidden
								className="-left-8 absolute top-2 size-[7px] rounded-full bg-foreground ring-4 ring-background"
							/>

							<Reveal y={32}>
								<div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
									<h3 className="font-semibold text-xl tracking-[-0.02em] sm:text-2xl">
										{entry.role}
									</h3>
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
								</div>

								<p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-muted-foreground">
									<span className="font-medium text-foreground">
										{entry.company}
									</span>
									<span aria-hidden>·</span>
									{entry.location}
									{entry.current && (
										<span className="ml-1 rounded-full border border-border px-2 py-0.5 font-mono text-[0.625rem] text-foreground uppercase tracking-[0.1em]">
											{t("current")}
										</span>
									)}
								</p>

								<ul className="mt-5 flex flex-col gap-2.5">
									{entry.bullets.map((bullet) => (
										<li
											key={bullet}
											className="flex gap-3 text-pretty text-muted-foreground leading-relaxed"
										>
											<span aria-hidden className="pt-2.5">
												<span className="block h-px w-4 bg-border" />
											</span>
											{bullet}
										</li>
									))}
								</ul>
							</Reveal>
						</li>
					))}
				</ol>
			</div>
		</Section>
	);
};
