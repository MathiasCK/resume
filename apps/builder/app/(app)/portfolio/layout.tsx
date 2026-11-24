import { PortfolioNav } from "~/components/portfolio-nav";

const PortfolioLayout = ({ children }: LayoutProps<"/portfolio">) => (
	<>
		<PortfolioNav />
		{children}
	</>
);

export default PortfolioLayout;
