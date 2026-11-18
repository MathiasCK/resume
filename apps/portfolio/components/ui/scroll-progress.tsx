"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "~/lib/gsap";

/** The hairline under the header that fills as the page is read. */
export const ScrollProgress = () => {
	const bar = useRef<HTMLDivElement>(null);

	useGSAP(() => {
		// Not routed through `withMotion`: this tracks the scrollbar rather than
		// animating on its own, so it is useful at any motion preference.
		gsap.set(bar.current, { scaleX: 0, transformOrigin: "left center" });

		ScrollTrigger.create({
			start: 0,
			end: () => ScrollTrigger.maxScroll(window),
			onUpdate: ({ progress }) => gsap.set(bar.current, { scaleX: progress }),
		});
	});

	return (
		<div className="absolute inset-x-0 bottom-0 h-px bg-border">
			<div ref={bar} className="h-full w-full bg-foreground" />
		</div>
	);
};
