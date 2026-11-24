"use client";

import { ThemeToggle } from "@resume/ui/theme-toggle";
import { cn } from "@resume/utils";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { DownloadCv } from "~/components/download-cv";
import { LocaleSwitcher } from "~/components/locale-switcher";
import { ScrollProgress } from "~/components/ui/scroll-progress";
import { gsap, ScrollTrigger, useGSAP } from "~/lib/gsap";

/**
 * `nav` is the ids of the sections that actually rendered, in page order —
 * the header can't advertise a section the CMS has switched off.
 */
export const SiteHeader = ({
	name,
	cvUrl,
	nav,
}: {
	name: string;
	cvUrl: string | null;
	nav: readonly string[];
}) => {
	const root = useRef<HTMLElement>(null);
	const [active, setActive] = useState<string>();
	const t = useTranslations("nav");

	useGSAP(
		() => {
			// The header only solidifies once the hero is behind it.
			ScrollTrigger.create({
				start: "top -80",
				end: 99999,
				onToggle: ({ isActive }) =>
					gsap.to(root.current, {
						backgroundColor: isActive
							? "color-mix(in oklab, var(--background) 82%, transparent)"
							: "transparent",
						duration: 0.3,
					}),
			});

			// Which section the reader is actually in, for the nav highlight.
			for (const id of [...nav, "contact"]) {
				const section = document.querySelector(`#${id}`);

				if (!section) continue;

				ScrollTrigger.create({
					trigger: section,
					start: "top 45%",
					end: "bottom 45%",
					onToggle: ({ isActive }) => isActive && setActive(id),
				});
			}
		},
		{ scope: root, dependencies: [nav] },
	);

	return (
		<header
			ref={root}
			className="fixed inset-x-0 top-0 z-50 backdrop-blur-sm supports-[backdrop-filter]:bg-transparent"
		>
			<div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
				<a
					href="#top"
					aria-label={t("home")}
					className="font-medium text-sm tracking-[-0.01em] transition-opacity hover:opacity-60"
				>
					{name}
				</a>

				<nav className="hidden items-center gap-1 md:flex">
					{[...nav, "contact"].map((id) => (
						<a
							key={id}
							href={`#${id}`}
							className={cn(
								"rounded-full px-3 py-1.5 text-muted-foreground text-sm transition-colors hover:text-foreground",
								active === id && "bg-foreground/5 text-foreground",
							)}
						>
							{t(id)}
						</a>
					))}
				</nav>

				<div className="flex items-center gap-1.5">
					<LocaleSwitcher />
					<ThemeToggle />
					<DownloadCv url={cvUrl} />
				</div>
			</div>

			<ScrollProgress />
		</header>
	);
};
