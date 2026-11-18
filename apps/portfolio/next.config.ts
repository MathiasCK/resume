import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
	// The workspace root, so tracing picks up the hoisted node_modules.
	outputFileTracingRoot: fileURLToPath(new URL("../../", import.meta.url)),
	cacheComponents: true,
	partialPrefetching: true,
	turbopack: {
		rules: {
			"*.css": {
				loaders: ["@tailwindcss/turbopack"],
				as: "*.css",
			},
		},
	},
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
