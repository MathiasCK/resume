import type { Locale } from "@resume/i18n";
import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Reveal } from "~/components/ui/reveal";
import { Section } from "~/components/ui/section";
import { getContent } from "~/lib/content";

export const Projects = async ({
	locale,
	index,
}: {
	locale: Locale;
	index: string;
}) => {
	const t = await getTranslations({ locale, namespace: "projects" });
	const { projects } = await getContent(locale);

	return (
		<Section id="projects" index={index} label={t("label")} title={t("title")}>
			<div className="flex flex-col divide-y divide-border border-border border-t border-b">
				{projects.map((project) => {
					// A project without a link is still worth showing — it just isn't
					// a link, so the whole row stops pretending to be clickable.
					const Wrapper = project.url ? "a" : "div";

					return (
						<Reveal key={project.id}>
							<Wrapper
								{...(project.url && {
									href: project.url,
									target: "_blank",
									rel: "noreferrer",
								})}
								className="group grid gap-3 py-8 sm:grid-cols-[10rem_1fr] sm:gap-8"
							>
								<div className="font-mono text-muted-foreground text-xs uppercase tracking-[0.14em] sm:pt-1.5">
									{[project.year, project.role].filter(Boolean).join(" · ")}
								</div>

								<div>
									<h3 className="flex items-center gap-2 font-semibold text-xl tracking-[-0.02em] sm:text-2xl">
										{project.title}
										{project.url && (
											<ArrowUpRight className="size-5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
										)}
									</h3>

									{Boolean(project.blurb) && (
										<p className="mt-3 max-w-2xl text-pretty text-muted-foreground leading-relaxed">
											{project.blurb}
										</p>
									)}

									{project.stack.length > 0 && (
										<ul className="mt-5 flex flex-wrap gap-2">
											{project.stack.map((item) => (
												<li
													key={item}
													className="rounded-full border border-border px-3 py-1 text-xs"
												>
													{item}
												</li>
											))}
										</ul>
									)}
								</div>
							</Wrapper>
						</Reveal>
					);
				})}
			</div>
		</Section>
	);
};
