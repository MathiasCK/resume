import { isLocale, LOCALES } from "@resume/i18n";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Providers } from "~/app/providers";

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

	// Imported directly rather than through `getMessages()`: the catalog is a
	// static file keyed by the route segment, so prerendering can see it.
	const messages = (await import(`~/messages/${locale}.json`)).default;

	return (
		<html
			lang={locale}
			suppressHydrationWarning
			className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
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
	const t = await getTranslations({ locale, namespace: "meta" });

	return {
		title: { default: t("title"), template: `%s · ${t("name")}` },
		description: t("description"),
		openGraph: {
			type: "profile",
			title: t("title"),
			description: t("description"),
		},
	};
};

export default LocaleLayout;
