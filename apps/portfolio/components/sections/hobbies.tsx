import type { Locale } from "@resume/i18n";
import { getTranslations } from "next-intl/server";
import { Reveal } from "~/components/ui/reveal";
import { Section } from "~/components/ui/section";
import { getContent } from "~/lib/content";

export const Hobbies = async ({
	locale,
	index,
}: {
	locale: Locale;
	index: string;
}) => {
	const t = await getTranslations({ locale, namespace: "hobbies" });
	const { hobbies } = await getContent(locale);

	return (
		<Section id="hobbies" index={index} label={t("label")} title={t("title")}>
			<Reveal stagger={0.06} className="flex flex-wrap gap-2">
				{hobbies.map((hobby) => (
					<span
						key={hobby.id}
						className="rounded-full border border-border px-3.5 py-1.5 text-sm transition-colors hover:border-foreground/40 hover:bg-foreground/[0.04]"
					>
						{hobby.name}
					</span>
				))}
			</Reveal>
		</Section>
	);
};
