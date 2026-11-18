import { cn } from "@resume/utils";
import type { PropsWithChildren } from "react";
import { Reveal } from "~/components/ui/reveal";

type Props = PropsWithChildren<{
	id: string;
	/** The two-digit marker in the rail, e.g. "02". */
	index: string;
	label: string;
	title: string;
	className?: string;
}>;

/**
 * The shell every section below the hero shares: a sticky rail on the left for
 * the label, the content on the right.
 */
export const Section = ({
	id,
	index,
	label,
	title,
	className,
	children,
}: Props) => (
	<section
		id={id}
		className={cn(
			"mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32",
			className,
		)}
	>
		<div className="grid gap-10 lg:grid-cols-[14rem_1fr] lg:gap-16">
			<div className="lg:sticky lg:top-28 lg:self-start">
				<Reveal>
					<p className="flex items-center gap-3 font-mono text-muted-foreground text-xs uppercase tracking-[0.18em]">
						<span className="text-foreground/30">{index}</span>
						{label}
					</p>
					<h2 className="mt-3 text-balance font-semibold text-3xl tracking-[-0.03em] sm:text-4xl">
						{title}
					</h2>
				</Reveal>
			</div>

			<div>{children}</div>
		</div>
	</section>
);
