import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Runs `build` only where motion is welcome, and otherwise hands the elements
 * straight to `settle` in their finished state. Every animation on the page
 * goes through this, so "reduce motion" is never something a component can
 * forget.
 */
const withMotion = (
	build: () => void,
	settle: () => void,
	scope?: Element | null,
) => {
	gsap.matchMedia(scope ?? undefined).add(
		{
			motion: "(prefers-reduced-motion: no-preference)",
			reduced: "(prefers-reduced-motion: reduce)",
		},
		(context) => {
			const { motion } = context.conditions as { motion: boolean };

			if (motion) {
				build();

				return;
			}

			settle();
		},
	);
};

const number = (element: Element, name: string, fallback: number) => {
	const raw = element.getAttribute(name);
	const value = raw === null ? Number.NaN : Number(raw);

	return Number.isFinite(value) ? value : fallback;
};

const each = (selector: string, run: (element: HTMLElement) => void) => {
	for (const element of document.querySelectorAll<HTMLElement>(selector)) {
		run(element);
	}
};

/**
 * Fades an element up the first time it scrolls into view. With
 * `data-stagger`, its direct children come in one after another instead.
 */
const reveals = () =>
	each("[data-reveal]", (element) => {
		const staggered = element.hasAttribute("data-stagger");
		const targets = staggered ? Array.from(element.children) : [element];
		const y = number(element, "data-y", 24);

		withMotion(
			() => {
				// The wrapper carries the hidden state; staggered children are shown
				// through it, one at a time.
				if (staggered) gsap.set(element, { opacity: 1 });

				gsap.fromTo(
					targets,
					{ opacity: 0, y },
					{
						opacity: 1,
						y: 0,
						duration: 0.9,
						delay: number(element, "data-delay", 0),
						ease: "power3.out",
						stagger: staggered ? number(element, "data-stagger", 0) : undefined,
						scrollTrigger: { trigger: element, start: "top 88%", once: true },
					},
				);
			},
			() => gsap.set([element, ...targets], { opacity: 1, y: 0 }),
			element,
		);
	});

/**
 * The masked line reveal: each line sits in an overflow-hidden row and slides
 * up from under its own edge.
 */
const revealLines = () =>
	each("[data-reveal-lines]", (element) => {
		const targets = element.querySelectorAll("[data-line]");
		const immediate = element.hasAttribute("data-immediate");

		withMotion(
			() => {
				gsap.fromTo(
					targets,
					{ yPercent: 115 },
					{
						yPercent: 0,
						duration: 1.1,
						delay: number(element, "data-delay", 0),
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
	});

/** Lets an element lean towards the cursor. Fine pointers only. */
const magnetics = () =>
	each("[data-magnetic]", (element) => {
		const strength = number(element, "data-strength", 0.35);

		withMotion(
			() => {
				if (!window.matchMedia("(pointer: fine)").matches) return;

				const moveX = gsap.quickTo(element, "x", {
					duration: 0.5,
					ease: "power3.out",
				});
				const moveY = gsap.quickTo(element, "y", {
					duration: 0.5,
					ease: "power3.out",
				});

				element.addEventListener("pointermove", (event) => {
					const bounds = element.getBoundingClientRect();

					moveX((event.clientX - (bounds.left + bounds.width / 2)) * strength);
					moveY((event.clientY - (bounds.top + bounds.height / 2)) * strength);
				});

				element.addEventListener("pointerleave", () => {
					moveX(0);
					moveY(0);
				});
			},
			() => gsap.set(element, { x: 0, y: 0 }),
			element,
		);
	});

/**
 * An endless band of text. The track is rendered twice and shifted by exactly
 * half its width, so the seam never shows.
 */
const marquees = () =>
	each("[data-marquee]", (element) => {
		const track = element.querySelector("[data-track]");

		if (!track) return;

		withMotion(
			() => {
				gsap.to(track, {
					xPercent: -50,
					duration: number(element, "data-duration", 24),
					ease: "none",
					repeat: -1,
				});
			},
			() => gsap.set(track, { xPercent: 0 }),
			element,
		);
	});

/** One line of the stack at a time, rolling upward. */
const stackTickers = () =>
	each("[data-stack-ticker]", (element) => {
		const track = element.querySelector("[data-track]");
		const steps = number(element, "data-steps", 0);

		if (!track || steps < 2) return;

		withMotion(
			() => {
				// The first word is repeated at the end, so the loop closes on itself
				// instead of snapping back through the whole list.
				gsap.to(track, {
					yPercent: -(100 / (steps + 1)) * steps,
					duration: steps * 1.4,
					ease: `steps(${steps})`,
					repeat: -1,
				});
			},
			() => gsap.set(track, { yPercent: 0 }),
			element,
		);
	});

/** A level bar that fills once it is scrolled into view. */
const languageBars = () =>
	each("[data-language-bar]", (element) => {
		const track = element.firstElementChild;

		if (!track) return;

		const fill = number(element, "data-fill", 1);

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
	});

/** The line that draws itself down the timeline as the list is read. */
const timelineRails = () =>
	each("[data-timeline-rail]", (element) => {
		const track = element.firstElementChild;
		const trigger = element.parentElement;

		if (!track || !trigger) return;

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
	});

/** The hairline under the header that fills as the page is read. */
const scrollProgress = () =>
	each("[data-scroll-progress]", (element) => {
		const bar = element.firstElementChild;

		if (!bar) return;

		// Not routed through `withMotion`: this tracks the scrollbar rather than
		// animating on its own, so it is useful at any motion preference.
		gsap.set(bar, { scaleX: 0, transformOrigin: "left center" });

		ScrollTrigger.create({
			start: 0,
			end: () => ScrollTrigger.maxScroll(window),
			onUpdate: ({ progress }) => gsap.set(bar, { scaleX: progress }),
		});
	});

const hero = () =>
	each("[data-hero]", (element) => {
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

				element.addEventListener("pointermove", (event) => {
					const bounds = element.getBoundingClientRect();

					moveX(event.clientX - bounds.left);
					moveY(event.clientY - bounds.top);
				});
			},
			() =>
				gsap.set(element.querySelectorAll("[data-fade]"), { opacity: 1, y: 0 }),
			element,
		);
	});

const siteHeader = () =>
	each("[data-site-header]", (element) => {
		// The header only solidifies once the hero is behind it.
		ScrollTrigger.create({
			start: "top -80",
			end: 99999,
			onToggle: ({ isActive }) =>
				gsap.to(element, {
					backgroundColor: isActive
						? "color-mix(in oklab, var(--background) 82%, transparent)"
						: "transparent",
					duration: 0.3,
				}),
		});

		// Which section the reader is actually in, for the nav highlight.
		const links =
			element.querySelectorAll<HTMLAnchorElement>("[data-nav-link]");

		for (const link of links) {
			const section = document.querySelector(`#${link.dataset.navLink}`);

			if (!section) continue;

			ScrollTrigger.create({
				trigger: section,
				start: "top 45%",
				end: "bottom 45%",
				onToggle: ({ isActive }) => {
					if (!isActive) return;

					for (const other of links) other.removeAttribute("data-active");

					link.setAttribute("data-active", "");
				},
			});
		}
	});

/**
 * The time where he actually is. Rendered as a placeholder on the server and
 * filled here — a clock is the one thing that cannot survive hydration.
 */
const localTime = () =>
	each("[data-local-time]", (element) => {
		const formatter = new Intl.DateTimeFormat("en-GB", {
			timeZone: "Europe/Oslo",
			hour: "2-digit",
			minute: "2-digit",
			second: "2-digit",
		});

		const tick = () => {
			element.textContent = formatter.format(new Date());
		};

		tick();
		setInterval(tick, 1000);
	});

reveals();
revealLines();
magnetics();
marquees();
stackTickers();
languageBars();
timelineRails();
scrollProgress();
hero();
siteHeader();
localTime();
