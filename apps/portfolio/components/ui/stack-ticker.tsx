"use client";

import { useRef } from "react";
import { gsap, useGSAP, withMotion } from "~/lib/gsap";

/**
 * One line of the stack at a time, rolling upward. The words come from the CV's
 * own skill groups, so the hero can never advertise something the CV doesn't.
 */
export const StackTicker = ({
	label,
	items,
}: {
	label: string;
	items: readonly string[];
}) => {
	const root = useRef<HTMLParagraphElement>(null);

	useGSAP(
		() => {
			const track = root.current?.querySelector("[data-track]");

			if (!track) return;

			withMotion(
				() => {
					// The first word is repeated at the end, so the loop closes on
					// itself instead of snapping back through the whole list.
					const steps = items.length;

					gsap.to(track, {
						yPercent: -(100 / (steps + 1)) * steps,
						duration: steps * 1.4,
						ease: `steps(${steps})`,
						repeat: -1,
					});
				},
				() => gsap.set(track, { yPercent: 0 }),
				root.current,
			);
		},
		{ scope: root },
	);

	return (
		<p className="flex items-center gap-2 font-mono text-muted-foreground text-xs uppercase tracking-[0.12em]">
			{label}
			<span className="h-4 overflow-hidden">
				<span data-track className="flex flex-col">
					{[...items, items[0]].map((item, index) => (
						<span
							key={`${item}-${index}`}
							className="flex h-4 shrink-0 items-center text-foreground"
						>
							{item}
						</span>
					))}
				</span>
			</span>
		</p>
	);
};
