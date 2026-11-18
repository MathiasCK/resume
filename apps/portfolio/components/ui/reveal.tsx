"use client";

import { cn } from "@resume/utils";
import { type PropsWithChildren, useRef } from "react";
import { gsap, useGSAP, withMotion } from "~/lib/gsap";

type Props = PropsWithChildren<{
	className?: string;
	/** Seconds to wait once the element has entered the viewport. */
	delay?: number;
	/** Pixels travelled on the way in. */
	y?: number;
	/**
	 * Set to animate the element's direct children one after another instead of
	 * the element itself — the gap between them, in seconds.
	 */
	stagger?: number;
}>;

/**
 * Fades its contents up the first time they scroll into view. The hidden start
 * state lives in CSS (`[data-reveal]`), so nothing flashes before GSAP loads
 * and a reduced-motion visitor never sees it at all.
 */
export const Reveal = ({
	children,
	className,
	delay = 0,
	y = 24,
	stagger,
}: Props) => {
	const root = useRef<HTMLDivElement>(null);

	useGSAP(
		() => {
			const element = root.current;

			if (!element) return;

			const targets =
				stagger === undefined ? [element] : Array.from(element.children);

			withMotion(
				() => {
					// The wrapper carries the hidden state; staggered children are shown
					// through it, one at a time.
					if (stagger !== undefined) gsap.set(element, { opacity: 1 });

					gsap.fromTo(
						targets,
						{ opacity: 0, y },
						{
							opacity: 1,
							y: 0,
							duration: 0.9,
							delay,
							ease: "power3.out",
							stagger,
							scrollTrigger: { trigger: element, start: "top 88%", once: true },
						},
					);
				},
				() => gsap.set([element, ...targets], { opacity: 1, y: 0 }),
				element,
			);
		},
		{ scope: root },
	);

	return (
		<div ref={root} data-reveal className={cn(className)}>
			{children}
		</div>
	);
};
