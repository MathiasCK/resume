"use client";

import { cn } from "@resume/utils";
import { useRef } from "react";
import { gsap, useGSAP, withMotion } from "~/lib/gsap";

type Props = {
	/** One entry per rendered line — the break is authored, never measured. */
	lines: readonly string[];
	className?: string;
	lineClassName?: string;
	/** Skips the scroll trigger and plays as soon as the page is ready. */
	immediate?: boolean;
	delay?: number;
};

/**
 * The masked line reveal: each line sits in an overflow-hidden row and slides
 * up from under its own edge.
 */
export const RevealLines = ({
	lines,
	className,
	lineClassName,
	immediate = false,
	delay = 0,
}: Props) => {
	const root = useRef<HTMLDivElement>(null);

	useGSAP(
		() => {
			const element = root.current;

			if (!element) return;

			const targets = element.querySelectorAll("[data-line]");

			withMotion(
				() => {
					gsap.fromTo(
						targets,
						{ yPercent: 115 },
						{
							yPercent: 0,
							duration: 1.1,
							delay,
							ease: "power4.out",
							stagger: 0.08,
							scrollTrigger: immediate
								? undefined
								: { trigger: element, start: "top 88%", once: true },
						},
					);
				},
				() => gsap.set(targets, { yPercent: 0 }),
				element,
			);
		},
		{ scope: root },
	);

	return (
		<div ref={root} className={cn(className)}>
			{lines.map((line) => (
				<span key={line} className="block overflow-hidden pb-[0.08em]">
					<span
						data-line
						className={cn("block translate-y-full", lineClassName)}
					>
						{line}
					</span>
				</span>
			))}
		</div>
	);
};
