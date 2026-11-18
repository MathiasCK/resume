import type { Locale } from "@resume/i18n";
import { RESUME_TEXT } from "@resume/schemas";
import { formatMonth } from "@resume/utils";
import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Reveal } from "~/components/ui/reveal";
import { Section } from "~/components/ui/section";

type Post = {
	slug: string;
	title: string;
	date: string;
	readingTime: string;
	blurb: string;
};

export const Writing = async ({ locale }: { locale: Locale }) => {
	const t = await getTranslations({ locale, namespace: "writing" });
	const posts = t.raw("posts") as Post[];
	const { dateLocale } = RESUME_TEXT[locale];

	return (
		<Section id="writing" index="05" label={t("label")} title={t("title")}>
			<ol className="flex flex-col border-border border-t">
				{posts.map((post, index) => (
					<li key={post.slug} className="border-border border-b">
						<Reveal>
							<a
								href={`/${locale}/writing/${post.slug}`}
								className="group flex gap-5 py-7 transition-colors sm:gap-8"
							>
								<span className="pt-1 font-mono text-muted-foreground/60 text-xs tabular-nums">
									{String(index + 1).padStart(2, "0")}
								</span>

								<span className="flex-1">
									<span className="flex items-start justify-between gap-4">
										<span className="text-balance font-medium text-xl leading-snug tracking-[-0.02em] transition-transform duration-300 group-hover:translate-x-1 sm:text-2xl">
											{post.title}
										</span>
										<ArrowUpRight className="mt-1 size-5 shrink-0 text-muted-foreground opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
									</span>

									<span className="mt-2.5 block max-w-xl text-pretty text-muted-foreground leading-relaxed">
										{post.blurb}
									</span>

									<span className="mt-4 flex items-center gap-3 font-mono text-muted-foreground/70 text-xs uppercase tracking-[0.1em]">
										{formatMonth(post.date, dateLocale)}
										<span aria-hidden className="h-px w-4 bg-border" />
										{post.readingTime}
									</span>
								</span>
							</a>
						</Reveal>
					</li>
				))}
			</ol>
		</Section>
	);
};
