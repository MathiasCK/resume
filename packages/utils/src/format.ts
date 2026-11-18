/** "2021-03" → "Mar 2021". Anything unparseable is passed through as typed. */
export const formatMonth = (value: string, locale = "en-US") => {
	const match = /^(\d{4})-(\d{2})$/.exec(value.trim());

	if (!match) return value.trim();

	const [, year, month] = match;
	const date = new Date(Number(year), Number(month) - 1);

	return date.toLocaleDateString(locale, { month: "short", year: "numeric" });
};

export const formatRange = (
	start: string,
	end: string,
	current: boolean,
	options?: { locale?: string; present?: string },
) => {
	const { locale = "en-US", present = "Present" } = options ?? {};
	const from = formatMonth(start, locale);
	const to = current ? present : formatMonth(end, locale);

	return [from, to].filter(Boolean).join(" – ");
};

export const slugify = (value: string) =>
	value
		.toLowerCase()
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "") || "document";
