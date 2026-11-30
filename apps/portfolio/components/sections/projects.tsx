import type { Locale } from "@resume/i18n";
import {
	type ProjectLink,
	type ProjectLinkKind,
	projectLinkLabel,
} from "@resume/schemas";
import { ArrowUpRight, BookOpen, Github, Link2 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Reveal } from "~/components/ui/reveal";
import { Section } from "~/components/ui/section";
import { getContent } from "~/lib/content";

const LINK_ICONS: Record<ProjectLinkKind, typeof ArrowUpRight> = {
	website: ArrowUpRight,
	repo: Github,
	article: BookOpen,
	other: Link2,
};

const ProjectLinks = ({ links }: { links: ProjectLink[] }) => (
	<ul className="mt-5 flex flex-wrap gap-2">
		{links.map((link) => {
			const Icon = LINK_ICONS[link.kind];

			return (
				<li key={link.id}>
					<a
						href={link.url}
						target="_blank"
						rel="noreferrer"
						className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
					>
						<Icon className="size-3.5" />
						{projectLinkLabel(link)}
					</a>
				</li>
			);
		})}
	</ul>
);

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
				{projects.map((project) => (
					<Reveal key={project.id}>
						{/* Each link is its own target rather than the row being one big
						    anchor — a project can hand out a site, a repo and a write-up,
						    and anchors don't nest. */}
						<div className="grid gap-3 py-8 sm:grid-cols-[10rem_1fr] sm:gap-8">
							<div className="font-mono text-muted-foreground text-xs uppercase tracking-[0.14em] sm:pt-1.5">
								{[project.year, project.role].filter(Boolean).join(" · ")}
							</div>

							<div>
								<h3 className="font-semibold text-xl tracking-[-0.02em] sm:text-2xl">
									{project.title}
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

								{project.links.length > 0 && (
									<ProjectLinks links={project.links} />
								)}
							</div>
						</div>
					</Reveal>
				))}
			</div>
		</Section>
	);
};
