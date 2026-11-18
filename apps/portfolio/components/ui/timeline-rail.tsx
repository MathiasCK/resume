"use client";

import { useRef } from "react";
import { gsap, useGSAP, withMotion } from "~/lib/gsap";

/**
 * The line that draws itself down the timeline as the list is read. Absolutely
 * positioned, so it measures the element it is dropped into.
 */
export const TimelineRail = () => {
	const root = useRef<HTMLDivElement>(null);

	useGSAP(
		() => {
			const element = root.current;
			const track = element?.firstElementChild;
			const trigger = element?.parentElement;

			if (!element || !track || !trigger) return;

			withMotion(
				() => {
					gsap.fromTo(
						track,
						{ scaleY: 0 },
						{
							scaleY: 1,
							ease: "none",
							transformOrigin: "top center",
							scrollTrigger: {
								trigger,
								start: "top 70%",
								end: "bottom 80%",
								scrub: 0.4,
							},
						},
					);
				},
				() => gsap.set(track, { scaleY: 1 }),
				element,
			);
		},
		{ scope: root },
	);

	return (
		<div
			ref={root}
			aria-hidden
			className="absolute top-2 bottom-2 left-[3px] w-px bg-border"
		>
			<div className="h-full w-full origin-top bg-foreground/60" />
		</div>
	);
};
