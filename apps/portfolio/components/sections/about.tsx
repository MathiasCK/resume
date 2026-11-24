import type { Locale } from "@resume/i18n";
import { getTranslations } from "next-intl/server";
import { Reveal } from "~/components/ui/reveal";
import { Section } from "~/components/ui/section";

type Stat = { value: string; label: string };

export const About = async ({
	locale,
	index,
}: {
	locale: Locale;
	index: string;
}) => {
	const t = await getTranslations({ locale, namespace: "about" });
	const paragraphs = t.raw("paragraphs") as string[];
	const stats = t.raw("stats") as Stat[];

	return (
		<Section id="about" index={index} label={t("label")} title={t("title")}>
			<Reveal stagger={0.12} className="flex flex-col gap-6">
				{paragraphs.map((paragraph) => (
					<p
						key={paragraph}
						className="max-w-2xl text-pretty text-lg leading-relaxed sm:text-xl"
					>
						{paragraph}
					</p>
				))}
			</Reveal>

			<Reveal
				stagger={0.08}
				className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4"
			>
				{stats.map((stat) => (
					<div key={stat.label} className="bg-background p-5">
						<p className="font-semibold text-3xl tracking-[-0.03em]">
							{stat.value}
						</p>
						<p className="mt-2 text-muted-foreground text-sm leading-snug">
							{stat.label}
						</p>
					</div>
				))}
			</Reveal>
		</Section>
	);
};
