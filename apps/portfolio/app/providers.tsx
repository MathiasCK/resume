"use client";

import { ThemeProvider } from "next-themes";
import type { PropsWithChildren } from "react";

/**
 * The portfolio is dark, full stop — no toggle, and `forcedTheme` rather than
 * a default so a visitor who picked light here before (or whose system is
 * light) still gets the design as intended.
 */
export const Providers = ({ children }: PropsWithChildren) => (
	<ThemeProvider attribute="class" forcedTheme="dark">
		{children}
	</ThemeProvider>
);
