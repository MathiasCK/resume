"use client";

import { Check } from "lucide-react";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { ACCENT_IDS, ACCENTS, accentOf } from "~/lib/accents";
import { cn } from "~/lib/utils";

/**
 * One accent drives both templates, so a CV and the cover letter sent with it
 * look like a pair.
 */
export const AccentPicker = ({
	value,
	onChange,
}: {
	value: string;
	onChange: (accent: string) => void;
}) => (
	<Card>
		<CardHeader>
			<CardTitle className="text-base">Accent</CardTitle>
			<CardAction className="text-muted-foreground text-xs">
				{accentOf(value).label}
			</CardAction>
		</CardHeader>
		<CardContent className="flex flex-wrap gap-2">
			{ACCENT_IDS.map((id) => (
				<button
					key={id}
					type="button"
					aria-label={ACCENTS[id].label}
					aria-pressed={value === id}
					className={cn(
						"flex size-8 items-center justify-center rounded-full border-2 transition-transform",
						value === id
							? "border-foreground"
							: "border-transparent hover:scale-110",
					)}
					onClick={() => onChange(id)}
				>
					<span
						className="flex size-6 items-center justify-center rounded-full text-white"
						style={{ backgroundColor: ACCENTS[id].color }}
					>
						{value === id && <Check className="size-3.5" />}
					</span>
				</button>
			))}
		</CardContent>
	</Card>
);
