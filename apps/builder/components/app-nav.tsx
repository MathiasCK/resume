"use client";

import { ThemeToggle } from "@resume/ui/theme-toggle";
import { cn } from "@resume/utils";
import {
	FileText,
	FolderGit2,
	Languages,
	Library,
	SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "~/components/sign-out-button";

const LINKS = [
	{ href: "/", label: "Documents", icon: FileText },
	{ href: "/library", label: "Library", icon: Library },
	{ href: "/portfolio", label: "Site", icon: SlidersHorizontal },
	{ href: "/portfolio/translations", label: "Translations", icon: Languages },
	{ href: "/portfolio/projects", label: "Projects", icon: FolderGit2 },
] as const;

/**
 * Two jobs in one app: writing documents, and running the site those documents
 * feed. The nav is the seam — everything from `/portfolio` down is the CMS.
 */
export const AppNav = () => {
	const pathname = usePathname();

	return (
		<nav className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-sm">
			<div className="mx-auto flex w-full max-w-5xl items-center gap-1 px-6 py-2">
				{LINKS.map(({ href, label, icon: Icon }) => {
					// `/portfolio` is a prefix of its children, so only the longest
					// matching link lights up.
					const active =
						pathname === href ||
						(href !== "/" &&
							pathname.startsWith(href) &&
							!LINKS.some(
								(other) =>
									other.href.length > href.length &&
									pathname.startsWith(other.href),
							));

					return (
						<Link
							key={href}
							href={href}
							className={cn(
								"inline-flex items-center gap-2 rounded-md px-3 py-1.5 font-medium text-muted-foreground text-sm transition-colors hover:bg-muted hover:text-foreground",
								active && "bg-muted text-foreground",
							)}
						>
							<Icon className="size-4" />
							{label}
						</Link>
					);
				})}

				<div className="ml-auto flex items-center gap-2">
					<ThemeToggle />
					<SignOutButton />
				</div>
			</div>
		</nav>
	);
};
