export const LOCALES = ["en", "no"] as const;

export type Locale = (typeof LOCALES)[number];

export const defaultLocale: Locale = "en";

export const isLocale = (value: unknown): value is Locale =>
	typeof value === "string" && (LOCALES as readonly string[]).includes(value);

export const LOCALE_LABELS: Record<Locale, { short: string; name: string }> = {
	en: { short: "EN", name: "English" },
	no: { short: "NO", name: "Norsk" },
};
