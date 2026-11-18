"use client";

import { type PropsWithChildren, useRef } from "react";
import { gsap, useGSAP, withMotion } from "~/lib/gsap";

/**
 * Lets its child lean towards the cursor. Pointer-coarse devices and
 * reduced-motion visitors get a plain, stationary element.
 */
export const Magnetic = ({
	children,
	strength = 0.35,
}: PropsWithChildren<{ strength?: number }>) => {
	const root = useRef<HTMLSpanElement>(null);

	useGSAP(
		() => {
			const element = root.current;

			if (!element) return;

			withMotion(
				() => {
					const media = window.matchMedia("(pointer: fine)");

					if (!media.matches) return;

					const moveX = gsap.quickTo(element, "x", {
						duration: 0.5,
						ease: "power3.out",
					});
					const moveY = gsap.quickTo(element, "y", {
						duration: 0.5,
						ease: "power3.out",
					});

					const follow = (event: PointerEvent) => {
						const bounds = element.getBoundingClientRect();

						moveX(
							(event.clientX - (bounds.left + bounds.width / 2)) * strength,
						);
						moveY(
							(event.clientY - (bounds.top + bounds.height / 2)) * strength,
						);
					};

					const release = () => {
						moveX(0);
						moveY(0);
					};

					element.addEventListener("pointermove", follow);
					element.addEventListener("pointerleave", release);

					return () => {
						element.removeEventListener("pointermove", follow);
						element.removeEventListener("pointerleave", release);
					};
				},
				() => gsap.set(element, { x: 0, y: 0 }),
				element,
			);
		},
		{ scope: root },
	);

	return (
		<span ref={root} className="inline-block">
			{children}
		</span>
	);
};
