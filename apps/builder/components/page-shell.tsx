import type { PropsWithChildren, ReactNode } from "react";

/**
 * One page's heading and body. The nav around it comes from the `(app)` route
 * group's layout, so a page never renders its own chrome — which is what lets
 * the portfolio pages slot a second level of nav in between without each of
 * them knowing about it.
 */
export const PageShell = ({
	title,
	description,
	actions,
	children,
}: PropsWithChildren<{
	title: string;
	description: string;
	actions?: ReactNode;
}>) => (
	<main className="mx-auto w-full max-w-5xl flex-1 p-6">
		<header className="mb-8 flex flex-wrap items-end justify-between gap-3">
			<div>
				<h1 className="font-semibold text-2xl tracking-tight">{title}</h1>
				<p className="text-muted-foreground text-sm">{description}</p>
			</div>
			{actions && <div className="flex items-center gap-2">{actions}</div>}
		</header>

		{children}
	</main>
);
