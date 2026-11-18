"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Registered once, here, so no component has to remember to do it.
gsap.registerPlugin(useGSAP, ScrollTrigger);

export { gsap, ScrollTrigger, useGSAP };

/**
 * Runs `build` only where motion is welcome, and otherwise hands the elements
 * straight to `settle` in their finished state. Every animation in the app goes
 * through this, so "reduce motion" is never something a component can forget.
 */
export const withMotion = (
	// biome-ignore lint/suspicious/noConfusingVoidType: mirrors gsap's own context contract — return a cleanup, or nothing at all.
	build: () => (() => void) | void,
	settle: () => void,
	scope?: Element | null,
) => {
	const mm = gsap.matchMedia(scope ?? undefined);

	mm.add(
		{
			motion: "(prefers-reduced-motion: no-preference)",
			reduced: "(prefers-reduced-motion: reduce)",
		},
		(context) => {
			const { motion } = context.conditions as { motion: boolean };

			// Returned so a cleanup from `build` is still honoured on teardown.
			if (motion) return build();

			settle();
		},
	);

	return mm;
};
