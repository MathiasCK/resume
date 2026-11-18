"use client";

import { Loader2, Sparkles } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "~/components/ui/tooltip";
import { useRewrite } from "~/hooks/useAi";

type Props = {
	value: string;
	mode: "bullet" | "summary" | "paragraph";
	onRewrite: (text: string) => void;
	label?: string;
};

export const AiButton = ({ value, mode, onRewrite, label }: Props) => {
	const rewrite = useRewrite();

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<Button
					type="button"
					size="sm"
					variant="ghost"
					className="h-6 gap-1 px-1.5 text-muted-foreground text-xs"
					disabled={!value.trim() || rewrite.isPending}
					onClick={() =>
						rewrite.mutate({ text: value, mode }, { onSuccess: onRewrite })
					}
				>
					{rewrite.isPending ? (
						<Loader2 className="size-3 animate-spin" />
					) : (
						<Sparkles className="size-3" />
					)}
					{label ?? "Improve"}
				</Button>
			</TooltipTrigger>
			<TooltipContent>Rewrite this with AI</TooltipContent>
		</Tooltip>
	);
};
