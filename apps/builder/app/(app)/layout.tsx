import { AppNav } from "~/components/app-nav";

/**
 * The signed-in shell. A route group rather than a path segment, so the nav
 * renders once for every page under it without `/app` appearing in any URL —
 * and so the editor and the sign-in screen, which sit outside it, don't get a
 * nav they have no use for.
 */
const AppLayout = ({ children }: LayoutProps<"/">) => (
	<>
		<AppNav />
		{children}
	</>
);

export default AppLayout;
