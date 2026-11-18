"use client";

import { useRef } from "react";
import { gsap, useGSAP, withMotion } from "~/lib/gsap";

/** A level bar that fills once it is scrolled into view. */
export const LanguageBar = ({ fill }: { fill: number }) => {
	const root = useRef<HTMLDivElement>(null);

	useGSAP(
		() => {
			const element = root.current;
			const track = element?.firstElementChild;

			if (!element || !track) return;

			withMotion(
				() => {
					gsap.fromTo(
						track,
						{ scaleX: 0 },
						{
							scaleX: fill,
							duration: 1.1,
							ease: "power3.out",
							transformOrigin: "left center",
							scrollTrigger: { trigger: element, start: "top 90%", once: true },
						},
					);
				},
				() => gsap.set(track, { scaleX: fill, transformOrigin: "left center" }),
				element,
			);
		},
		{ scope: root },
	);

	return (
		// Decorative: the level is already written out next to it.
		<div ref={root} aria-hidden className="mt-3 h-px w-full bg-border">
			<div className="h-full w-full origin-left bg-foreground" />
		</div>
	);
};
