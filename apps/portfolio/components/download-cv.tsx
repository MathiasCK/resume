"use client";

import type { Locale } from "@resume/i18n";
import { Button } from "@resume/ui/button";
import { cn } from "@resume/utils";
import { Download } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cvUrlFor } from "~/lib/env";

/**
 * One button, one file: a plain link to the builder's public render of the
 * published CV, so what people download is whatever the builder holds right
 * now rather than a copy that has to be kept in step.
 */
export const DownloadCv = ({
	className,
	size = "sm",
}: {
	className?: string;
	size?: "sm" | "default" | "lg";
}) => {
	const t = useTranslations("cv");
	const locale = useLocale() as Locale;

	return (
		<Button asChild size={size} className={cn("group gap-2", className)}>
			<a href={cvUrlFor(locale)} download>
				<Download className="size-4 transition-transform group-hover:translate-y-0.5" />
				{t("download")}
			</a>
		</Button>
	);
};
