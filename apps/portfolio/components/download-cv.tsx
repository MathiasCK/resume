"use client";

import { Button } from "@resume/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@resume/ui/dropdown-menu";
import { cn } from "@resume/utils";
import { ChevronDown, Download } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { CV_SLUGS } from "~/data/resume";

/**
 * Picks which CV to take away. Each item is a plain download link to the route
 * that renders that variant in the language being read, so the browser handles
 * the file itself.
 */
export const DownloadCv = ({
	className,
	size = "sm",
}: {
	className?: string;
	size?: "sm" | "default" | "lg";
}) => {
	const t = useTranslations("cv");
	const locale = useLocale();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					type="button"
					size={size}
					className={cn("group gap-2", className)}
				>
					<Download className="size-4 transition-transform group-hover:translate-y-0.5" />
					{t("download")}
					<ChevronDown className="size-3.5 opacity-60" />
				</Button>
			</DropdownMenuTrigger>

			<DropdownMenuContent align="end" className="w-72">
				<DropdownMenuLabel className="text-muted-foreground text-xs uppercase tracking-[0.12em]">
					{t("choose")}
				</DropdownMenuLabel>
				<DropdownMenuSeparator />

				{CV_SLUGS.map((slug) => (
					<DropdownMenuItem key={slug} asChild className="cursor-pointer">
						<a href={`/api/cv/${locale}/${slug}`} download>
							<span className="flex flex-col gap-0.5">
								<span className="font-medium text-sm">
									{t(`variants.${slug}.label`)}
								</span>
								<span className="text-muted-foreground text-xs">
									{t(`variants.${slug}.description`)}
								</span>
							</span>
						</a>
					</DropdownMenuItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
