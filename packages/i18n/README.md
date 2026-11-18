# 🌍 `@resume/i18n`

The i18n setup shared by the apps in this monorepo: [next-intl](https://next-intl.dev) wired up once, so an app only has to supply its own message catalogs.

Consumed straight from source — `next`, `next-intl` and `react` are peer dependencies, so there is only ever one copy of each.

## Locales

```ts
import { LOCALES, type Locale, defaultLocale, isLocale, LOCALE_LABELS } from "@resume/i18n";
```

English and Norwegian, English being the default. `isLocale` is the guard every entry point uses before trusting a string from a URL.

## Entry points

| | |
| --- | --- |
| `@resume/i18n` | The locale constants, the type, and `isLocale`. No dependencies — safe to import from anywhere, including a PDF template. |
| `@resume/i18n/routing` | The next-intl `routing` object. |
| `@resume/i18n/navigation` | Locale-aware `Link`, `redirect`, `usePathname`, `useRouter`, `getPathname`. |
| `@resume/i18n/server` | `createRequestConfig({ getLocale, loadMessages })` — narrows whatever the request carried to a known locale, falling back to the default, then loads that catalog. |
| `@resume/i18n/proxy` | `LOCALE_HEADER`, `PATHNAME_HEADER`, `getPathnameLocale`, `stripLocale` — for the proxy that puts a locale in front of every route. |

## Where the locale comes from

`createRequestConfig` hands your `getLocale` the `requestLocale` Next resolved from the route segment. Take it, and the app can be prerendered per language:

```ts
export default createRequestConfig({
	getLocale: (requestLocale) => requestLocale,
	loadMessages: async (locale) => (await import(`../messages/${locale}.json`)).default,
});
```

Or ignore it and read a header, a cookie, or a database instead — the catalog loader is yours. The portfolio does the former; see [`apps/portfolio/i18n/request.ts`](../../apps/portfolio/i18n/request.ts).
