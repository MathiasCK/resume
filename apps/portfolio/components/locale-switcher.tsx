"use client";

import { LOCALE_LABELS, LOCALES, type Locale } from "@resume/i18n";
import { usePathname, useRouter } from "@resume/i18n/navigation";
import { Button } from "@resume/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@resume/ui/dropdown-menu";
import { cn } from "@resume/utils";
import { Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";

/**
 * Swaps the locale without leaving the section you were reading — `replace`
 * keeps the same pathname and only changes the prefix.
 */
export const LocaleSwitcher = () => {
	const t = useTranslations("common");
	const active = useLocale() as Locale;
	const pathname = usePathname();
	const router = useRouter();
	const [pending, start] = useTransition();

	const switchTo = (next: Locale) => {
		if (next === active) return;

		start(() => router.replace(pathname, { locale: next }));
	};

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					type="button"
					size="sm"
					variant="ghost"
					disabled={pending}
					aria-label={t("language")}
					className="font-mono text-xs tracking-[0.1em]"
				>
					{LOCALE_LABELS[active].short}
				</Button>
			</DropdownMenuTrigger>

			<DropdownMenuContent align="end" className="min-w-36">
				{LOCALES.map((locale) => (
					<DropdownMenuItem
						key={locale}
						onSelect={() => switchTo(locale)}
						className="cursor-pointer justify-between gap-3"
					>
						{LOCALE_LABELS[locale].name}
						<Check
							className={cn(
								"size-3.5",
								locale === active ? "opacity-100" : "opacity-0",
							)}
						/>
					</DropdownMenuItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
