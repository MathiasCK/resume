import type { Locale } from "@resume/i18n";
import { getTranslations } from "next-intl/server";
import { Reveal } from "~/components/ui/reveal";
import { Section } from "~/components/ui/section";
import { getContent } from "~/lib/content";

export const Skills = async ({
	locale,
	index,
}: {
	locale: Locale;
	index: string;
}) => {
	const t = await getTranslations({ locale, namespace: "skills" });
	const { resume } = await getContent(locale);
	const skills = resume?.skills ?? [];

	return (
		<Section id="skills" index={index} label={t("label")} title={t("title")}>
			<div className="flex flex-col divide-y divide-border border-border border-t border-b">
				{skills.map((group) => (
					<Reveal
						key={group.id}
						className="grid gap-3 py-6 sm:grid-cols-[10rem_1fr] sm:gap-8"
					>
						<h3 className="font-mono text-muted-foreground text-xs uppercase tracking-[0.14em] sm:pt-1.5">
							{group.name}
						</h3>

						<ul className="flex flex-wrap gap-2">
							{group.items.map((item) => (
								<li
									key={item}
									className="rounded-full border border-border px-3.5 py-1.5 text-sm transition-colors hover:border-foreground/40 hover:bg-foreground/[0.04]"
								>
									{item}
								</li>
							))}
						</ul>
					</Reveal>
				))}
			</div>
		</Section>
	);
};
