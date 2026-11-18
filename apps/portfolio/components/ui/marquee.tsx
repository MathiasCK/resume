"use client";

import { useRef } from "react";
import { gsap, useGSAP, withMotion } from "~/lib/gsap";

/**
 * An endless band of text. The track is rendered twice and shifted by exactly
 * half its width, so the seam never shows.
 */
export const Marquee = ({
	items,
	duration = 24,
}: {
	items: readonly string[];
	duration?: number;
}) => {
	const root = useRef<HTMLDivElement>(null);

	useGSAP(
		() => {
			const track = root.current?.querySelector("[data-track]");

			if (!track) return;

			withMotion(
				() => {
					gsap.to(track, {
						xPercent: -50,
						duration,
						ease: "none",
						repeat: -1,
					});
				},
				() => gsap.set(track, { xPercent: 0 }),
				root.current,
			);
		},
		{ scope: root },
	);

	return (
		<div ref={root} className="overflow-hidden py-6" aria-hidden>
			<div data-track className="flex w-max">
				{[0, 1].map((copy) => (
					<div key={copy} className="flex shrink-0">
						{items.map((item) => (
							<span
								key={item}
								className="flex items-center gap-10 whitespace-nowrap pr-10 font-medium text-5xl tracking-[-0.03em] sm:text-7xl"
							>
								{item}
								<span className="size-2 shrink-0 rounded-full bg-foreground/25" />
							</span>
						))}
					</div>
				))}
			</div>
		</div>
	);
};
