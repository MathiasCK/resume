import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const newId = () => crypto.randomUUID();

/** "2021-03" → "Mar 2021". Anything unparseable is passed through as typed. */
export const formatMonth = (value: string) => {
	const match = /^(\d{4})-(\d{2})$/.exec(value.trim());

	if (!match) return value.trim();

	const [, year, month] = match;
	const date = new Date(Number(year), Number(month) - 1);

	return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
};

export const formatRange = (start: string, end: string, current: boolean) => {
	const from = formatMonth(start);
	const to = current ? "Present" : formatMonth(end);

	return [from, to].filter(Boolean).join(" – ");
};

export const move = <T>(items: T[], from: number, to: number) => {
	const next = [...items];
	const [moved] = next.splice(from, 1);

	next.splice(to, 0, moved);

	return next;
};

export const slugify = (value: string) =>
	value
		.toLowerCase()
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "") || "document";
