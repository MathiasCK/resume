import { defineRouting } from "next-intl/routing";
import { defaultLocale, LOCALES } from "./index";

export const routing = defineRouting({
	locales: [...LOCALES],
	defaultLocale,
});
