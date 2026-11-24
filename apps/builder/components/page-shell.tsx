import type { PropsWithChildren, ReactNode } from "react";
import { AppNav } from "~/components/app-nav";

/**
 * The chrome every page but the editor and the sign-in screen shares. The
 * editor is deliberately outside it — it needs the full window for the
 * preview, and its own header already carries the way back.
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
	<>
		<AppNav />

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
	</>
);
