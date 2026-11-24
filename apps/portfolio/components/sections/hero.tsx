"use client";

import { ArrowDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { LocalTime } from "~/components/ui/local-time";
import { RevealLines } from "~/components/ui/reveal-lines";
import { StackTicker } from "~/components/ui/stack-ticker";
import { gsap, useGSAP, withMotion } from "~/lib/gsap";

export const Hero = ({
	name,
	stack,
	available,
}: {
	name: string;
	/** Pulled from the CV's skill groups by the page, never written out here. */
	stack: readonly string[];
	/** Off drops the availability line rather than claiming the opposite. */
	available: boolean;
}) => {
	const root = useRef<HTMLElement>(null);
	const t = useTranslations("hero");
	const lines = t.raw("lines") as string[];

	useGSAP(
		() => {
			const element = root.current;

			if (!element) return;

			withMotion(
				() => {
					gsap.fromTo(
						element.querySelectorAll("[data-fade]"),
						{ opacity: 0, y: 16 },
						{
							opacity: 1,
							y: 0,
							duration: 0.9,
							delay: 0.5,
							stagger: 0.12,
							ease: "power3.out",
						},
					);

					// The hero recedes as the page moves past it, rather than scrolling
					// away flat.
					gsap.to(element.querySelector("[data-hero-inner]"), {
						yPercent: 12,
						opacity: 0.25,
						ease: "none",
						scrollTrigger: {
							trigger: element,
							start: "top top",
							end: "bottom top",
							scrub: true,
						},
					});

					const glow = element.querySelector("[data-glow]");

					if (!glow || !window.matchMedia("(pointer: fine)").matches) return;

					const moveX = gsap.quickTo(glow, "x", {
						duration: 1.1,
						ease: "power3",
					});
					const moveY = gsap.quickTo(glow, "y", {
						duration: 1.1,
						ease: "power3",
					});

					gsap.to(glow, { opacity: 1, duration: 1.2, delay: 0.4 });

					const follow = (event: PointerEvent) => {
						const bounds = element.getBoundingClientRect();

						moveX(event.clientX - bounds.left);
						moveY(event.clientY - bounds.top);
					};

					element.addEventListener("pointermove", follow);

					return () => element.removeEventListener("pointermove", follow);
				},
				() =>
					gsap.set(element.querySelectorAll("[data-fade]"), {
						opacity: 1,
						y: 0,
					}),
				element,
			);
		},
		{ scope: root },
	);

	return (
		<section
			ref={root}
			id="top"
			className="relative flex min-h-[100svh] items-center overflow-hidden"
		>
			{/* A grid that fades out before it reaches the content. */}
			<div
				aria-hidden
				className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,var(--color-foreground)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-foreground)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
			/>
			<div
				aria-hidden
				data-glow
				className="-left-64 -top-64 pointer-events-none absolute size-128 rounded-full bg-foreground/[0.07] opacity-0 blur-3xl"
			/>

			<div
				data-hero-inner
				className="mx-auto w-full max-w-6xl px-5 pt-28 pb-24 sm:px-8"
			>
				<div
					data-fade
					className="flex flex-wrap items-center justify-between gap-3 border-border border-b pb-4"
				>
					{available ? (
						<p className="flex items-center gap-2.5 text-muted-foreground text-sm">
							<span className="relative flex size-2">
								<span className="absolute inline-flex size-full animate-ping rounded-full bg-foreground/40" />
								<span className="relative inline-flex size-2 rounded-full bg-foreground" />
							</span>
							{t("availability")}
						</p>
					) : (
						<span />
					)}

					<LocalTime />
				</div>

				<h1 className="mt-8 font-semibold text-[clamp(2.75rem,9vw,7.5rem)] leading-[0.92] tracking-[-0.045em]">
					<span className="sr-only">
						{name} — {lines.join(" ")}
					</span>
					<span aria-hidden>
						<RevealLines lines={lines} immediate delay={0.15} />
					</span>
				</h1>

				<div className="mt-12 flex flex-col gap-8 border-border border-t pt-8 sm:flex-row sm:items-start sm:justify-between sm:gap-12">
					<p
						data-fade
						className="max-w-md text-balance text-muted-foreground leading-relaxed"
					>
						{t("intro")}
					</p>

					<div data-fade className="sm:pt-1">
						<StackTicker label={t("stack")} items={stack} />
					</div>

					<a
						data-fade
						href="#about"
						className="group flex items-center gap-3 text-muted-foreground text-sm transition-colors hover:text-foreground"
					>
						<span className="flex size-10 items-center justify-center rounded-full border border-border transition-colors group-hover:border-foreground">
							<ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" />
						</span>
						{t("scroll")}
					</a>
				</div>
			</div>
		</section>
	);
};
