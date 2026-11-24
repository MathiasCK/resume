"use client";

import { cn } from "@resume/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
	{ href: "/portfolio", label: "Settings" },
	{ href: "/portfolio/translations", label: "Translations" },
	{ href: "/portfolio/projects", label: "Projects" },
] as const;

/**
 * The second level, for the three faces of one thing. Underlined rather than
 * pills, so it reads as a level below the app nav instead of competing with it.
 */
export const PortfolioNav = () => {
	const pathname = usePathname();

	return (
		<div className="border-b">
			<div className="mx-auto flex w-full max-w-5xl gap-4 px-6">
				{TABS.map(({ href, label }) => {
					// Only the index tab needs an exact match; the others are leaves.
					const active =
						href === "/portfolio"
							? pathname === href
							: pathname.startsWith(href);

					return (
						<Link
							key={href}
							href={href}
							className={cn(
								"-mb-px border-b-2 px-1 py-2.5 font-medium text-muted-foreground text-sm transition-colors hover:text-foreground",
								active
									? "border-foreground text-foreground"
									: "border-transparent",
							)}
						>
							{label}
						</Link>
					);
				})}
			</div>
		</div>
	);
};
