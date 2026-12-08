import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import node from "@astrojs/node";
import { defaultLocale, LOCALES } from "@resume/i18n";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, envField, fontProviders } from "astro/config";

const resolve = (relative: string) =>
	fileURLToPath(new URL(relative, import.meta.url));

// The builder's own certificate is the fallback, so a fresh clone gets HTTPS
// here the moment the builder has it.
const CERTIFICATE_DIRECTORIES = ["./certificates", "../builder/certificates"];

const readCertificates = () => {
	for (const directory of CERTIFICATE_DIRECTORIES) {
		const key = resolve(`${directory}/localhost-key.pem`);
		const cert = resolve(`${directory}/localhost.pem`);

		if (existsSync(key) && existsSync(cert)) {
			return { key: readFileSync(key), cert: readFileSync(cert) };
		}
	}

	if (process.argv.includes("dev")) {
		console.warn(
			"No local HTTPS certificate found, serving over HTTP. Generate one with:\n" +
				"  mkcert -install\n" +
				"  mkcert -key-file apps/portfolio/certificates/localhost-key.pem \\\n" +
				"         -cert-file apps/portfolio/certificates/localhost.pem \\\n" +
				"         localhost 127.0.0.1 ::1",
		);
	}

	return undefined;
};

export default defineConfig({
	// On-demand rather than prerendered: the CMS calls `/api/revalidate` the
	// moment something is saved, and an edit has to be live without a rebuild.
	// `src/lib/content.ts` holds the cache that makes that cheap.
	output: "server",
	adapter: node({ mode: "standalone" }),

	env: {
		schema: {
			BUILDER_URL: envField.string({
				context: "server",
				access: "public",
				url: true,
			}),
			REVALIDATE_SECRET: envField.string({
				context: "server",
				access: "secret",
				optional: true,
			}),
		},
	},

	i18n: {
		locales: [...LOCALES],
		defaultLocale,
		routing: {
			prefixDefaultLocale: true,
			// `src/pages/index.astro` does the redirect instead, so there is one
			// place that decides where a bare `/` goes.
			redirectToDefaultLocale: false,
		},
	},

	// Self-hosted and preloaded, the way `next/font` did it — the variable names
	// are the ones `@resume/ui`'s theme already maps to `font-sans` / `font-mono`.
	fonts: [
		{
			name: "Geist",
			cssVariable: "--font-geist-sans",
			provider: fontProviders.google(),
			weights: [400, 500, 600, 700],
			subsets: ["latin"],
		},
		{
			name: "Geist Mono",
			cssVariable: "--font-geist-mono",
			provider: fontProviders.google(),
			weights: [400, 500],
			subsets: ["latin"],
		},
	],

	vite: {
		plugins: [tailwindcss()],
		server: {
			https: readCertificates(),
		},
	},
});
