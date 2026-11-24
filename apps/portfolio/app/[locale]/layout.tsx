import { isLocale, LOCALES } from "@resume/i18n";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Providers } from "~/app/providers";
import { getContent } from "~/lib/content";

import "~/app/globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

/** Every locale is a build target, so the page stays static in both languages. */
export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

const LocaleLayout = async ({ children, params }: LayoutProps<"/[locale]">) => {
	const { locale } = await params;

	if (!isLocale(locale)) notFound();

	setRequestLocale(locale);

	// Read straight off the content payload rather than through `getMessages()`:
	// it is keyed by the route segment and cached by tag, so prerendering can
	// see it and a CMS save still busts it.
	const { messages } = await getContent(locale);

	return (
		// `dark` is on the server-rendered markup, not left to next-themes to
		// add after hydration — the theme is fixed, so there is nothing to
		// resolve and nothing should flash light on the way there.
		<html
			lang={locale}
			className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
		>
			<body className="flex min-h-full flex-col">
				<NextIntlClientProvider locale={locale} messages={messages}>
					<Providers>{children}</Providers>
				</NextIntlClientProvider>
			</body>
		</html>
	);
};

export const generateMetadata = async ({
	params,
}: LayoutProps<"/[locale]">): Promise<Metadata> => {
	const { locale } = await params;

	if (!isLocale(locale)) return {};

	const t = await getTranslations({ locale, namespace: "meta" });
	const { site } = await getContent(locale);

	return {
		title: { default: t("title"), template: `%s · ${t("name")}` },
		description: t("description"),
		openGraph: {
			type: "profile",
			title: t("title"),
			description: t("description"),
			...(site.ogImageUrl && { images: [site.ogImageUrl] }),
		},
	};
};

export default LocaleLayout;
