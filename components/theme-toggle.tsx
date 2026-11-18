"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Suspense } from "react";
import { Button } from "~/components/ui/button";

export const ThemeToggleSkeleton = () => (
	<Button type="button" size="icon" variant="ghost" disabled>
		<Sun className="size-4" />
	</Button>
);

const UnsuspendedThemeToggle = () => {
	const { resolvedTheme, setTheme } = useTheme();

	return (
		<Button
			type="button"
			size="icon"
			variant="ghost"
			aria-label="Toggle theme"
			onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
		>
			<Sun className="size-4 dark:hidden" />
			<Moon className="hidden size-4 dark:block" />
		</Button>
	);
};

export const ThemeToggle: typeof UnsuspendedThemeToggle = () => (
	<Suspense fallback={<ThemeToggleSkeleton />}>
		<UnsuspendedThemeToggle />
	</Suspense>
);
