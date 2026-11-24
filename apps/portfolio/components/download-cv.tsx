"use client";

import { Button } from "@resume/ui/button";
import { cn } from "@resume/utils";
import { Download } from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * One button, one file: a plain link to the builder's public render of the CV
 * published for this language, so what people download is whatever the builder
 * holds right now rather than a copy that has to be kept in step. The URL
 * comes down with the content, which is why nothing renders until a CV is
 * actually published.
 */
export const DownloadCv = ({
	url,
	className,
	size = "sm",
}: {
	url: string | null;
	className?: string;
	size?: "sm" | "default" | "lg";
}) => {
	const t = useTranslations("cv");

	if (!url) return null;

	return (
		<Button asChild size={size} className={cn("group gap-2", className)}>
			<a href={url} download>
				<Download className="size-4 transition-transform group-hover:translate-y-0.5" />
				{t("download")}
			</a>
		</Button>
	);
};
