# ✨ `@resume/portfolio`

The personal site. A single scrolling page that tells the same story the CV does — in **English or Norwegian** — and hands the visitor that CV as a PDF, in the language they're reading, rendered on demand from the very same data.

No "my projects" section, by design. The work is described in the experience timeline instead.

## 🧭 The page

| Section | What it does |
| --- | --- |
| **Hero** | Name, headline, current role and the local time in Oslo, over a ticker cycling the headline stack. Masked line reveal, a grid that fades at the edges, and a soft glow that follows the cursor. Recedes as the page scrolls past it. |
| **About** | The short version in prose, plus four stat tiles. |
| **Experience** | A timeline whose rail draws itself as you scroll. One entry per role from the CV data. |
| **Skills** | The CV's skill groups as rows of chips. |
| **Background** | Education, and languages with a level bar that fills on entry. |
| **Contact** | Email, socials, a second download button, and an endless marquee. |

A fixed header carries the section nav (which highlights whatever you're reading), the language switcher, the theme toggle, the download button, and a hairline progress bar.

## 🌍 Two languages

Every page lives under a locale: `/en` and `/no`. A request without one is redirected to the default by [`proxy.ts`](proxy.ts), which also passes the resolved locale along in a header.

The wiring is [`@resume/i18n`](../../packages/i18n); this app supplies the catalogs:

```
messages/en.json
messages/no.json
```

**All readable copy lives there.** [`data/site.ts`](data/site.ts) keeps only the things that are the same in any language — anchors and social URLs.

The locale is read **once**, from `params`, and handed down as a prop:

```tsx
const { locale } = await params;   // components/pages/home-page.tsx

<Experience locale={locale} />
```

Nothing calls `getLocale()` deep in the tree. That is deliberate: reading the locale back out of the request store counts as runtime data under `cacheComponents`, and would stop both languages from being prerendered. For the same reason the layout imports its catalog directly rather than through `getMessages()`. The build output should show `○ /en` and `○ /no` as static — if it ever shows `ƒ`, something started reading the request again.

The switcher ([`components/locale-switcher.tsx`](components/locale-switcher.tsx)) uses next-intl's `router.replace(pathname, { locale })`, so changing language keeps you on the same page rather than sending you home.

## ⬇️ Download CV

The button is a dropdown: pick a version, get a file.

```
app/api/cv/[locale]/[slug]/route.tsx
  →  renderToBuffer(<ResumeDocument content={…} locale={…} />)
```

The locale is in the path because route handlers sit outside the locale-prefixed pages — the proxy's matcher skips `/api`.

The route renders [`@resume/pdf`](../../packages/pdf) — the **same** template the builder app previews — so there is no exported file lying around to go stale. Section headings, month names and the references line follow the locale; the CV's own words come from that locale's document. Variants live in [`data/resume/index.ts`](data/resume/index.ts) and are only ever transforms of one base document:

| Slug | What it is |
| --- | --- |
| `full` | Every role, every bullet. Two pages. |
| `one-page` | The three most recent roles with two bullets each, one education entry, no links or references. One page. |

Adding a version means adding a transform to `cvVariant()` — never a second copy of the content. Because a variant is a function of `(locale, slug)`, adding a language gives you every variant in it for free.

> The font files in [`public/fonts`](public/fonts) are what the PDF embeds. They have to be here, in the app that renders — see the [`@resume/pdf` README](../../packages/pdf/README.md#fonts).

## 📝 The data

Content is split by what it is rather than by where it appears:

| | |
| --- | --- |
| [`data/resume/en.ts`](data/resume/en.ts), [`data/resume/no.ts`](data/resume/no.ts) | One `ResumeContent` per language, parsed through [`@resume/schemas`](../../packages/schemas) — exactly the shape the builder saves. Entry ids match across locales, so an entry is the same entry in either language. |
| [`data/resume/index.ts`](data/resume/index.ts) | `resumeFor(locale)` and `cvVariant(locale, slug)`. |
| [`messages/*.json`](messages) | Every readable string that isn't CV data: hero copy, the about prose, stats, the writing feed, section titles, button labels. |
| [`data/site.ts`](data/site.ts) | Anchors and social URLs — the same in any language. |

The CV data and the page copy are **real** — there is no placeholder content left on the page.

Two things in the CV data are published deliberately, and are worth a second look before the site goes public:

- **Phone number and personal email** appear in the downloadable PDF, because they are on the CV. Clear `profile.phone` in both `data/resume/*.ts` to drop it.
- **The reference list is not published.** The CV names eight people with their phone numbers and email addresses; `referencesOnRequest: true` prints "References available on request" instead.

## 🎬 Motion

GSAP with ScrollTrigger, registered once in [`lib/gsap.ts`](lib/gsap.ts).

Every animation goes through `withMotion(build, settle)` from that file, which runs `build` only under `(prefers-reduced-motion: no-preference)` and otherwise calls `settle` to put the elements straight into their finished state. **Reduced motion is not something a component can forget.**

The reusable pieces live in [`components/ui`](components/ui):

| | |
| --- | --- |
| `<Reveal>` | Fades its contents up on entry. Pass `stagger` to animate its direct children one by one instead. |
| `<RevealLines lines={[…]}>` | The masked line reveal. Breaks are authored, never measured. |
| `<Magnetic>` | Lets its child lean towards the cursor. Fine pointers only. |
| `<Marquee>` | An endless band — the track is rendered twice and shifted by half its width, so the seam never shows. |
| `<TimelineRail>` / `<LanguageBar>` | Scrubbed and triggered bars. |
| `<ScrollProgress>` | The hairline under the header. |
| `<StackTicker>` | Rolls through the headline stack one word at a time. Its words come from the CV's own skill groups (`skill-frameworks` + `skill-commerce`), so the hero can never advertise something the CV doesn't — and it stops at eight, because a ticker nobody waits out says nothing. |
| `<LocalTime>` | The clock in Oslo. Renders a placeholder on the server and fills on mount, since a clock is the one thing that cannot survive hydration. |

The hidden start state for reveals lives in CSS (`[data-reveal]` in [`app/globals.css`](app/globals.css)) rather than in JavaScript, so nothing flashes before GSAP loads — and a reduced-motion or no-JS visitor never sees it hidden at all.

## 🧱 Structure

```
apps/portfolio/
├── app/
│   ├── [locale]/
│   │   ├── layout.tsx              # <html lang>, fonts, metadata, providers
│   │   └── page.tsx                # one-line re-export of HomePage
│   ├── api/cv/[locale]/[slug]/     # renders a CV variant as a PDF
│   ├── globals.css                 # the shared theme + @source + reveal state
│   └── providers.tsx               # next-themes
├── components/
│   ├── pages/home-page.tsx         # reads the locale, composes the sections
│   ├── sections/                   # hero · about · experience · skills · background · contact · site-header
│   ├── ui/                         # the motion primitives above
│   ├── download-cv.tsx             # the variant dropdown
│   └── locale-switcher.tsx         # EN / NO
├── data/                           # resume/{en,no}.ts · site.ts
├── messages/                       # en.json · no.json  ← all readable copy
├── i18n/request.ts                 # next-intl catalog loader
├── lib/gsap.ts                     # plugin registration + withMotion
├── proxy.ts                        # /  →  /en
└── public/fonts/                   # Inter, embedded into the PDF
```

Pages are server components; `"use client"` sits only on the leaves that animate or need the locale on the client. `app/[locale]/page.tsx` is a one-line re-export, matching the builder — the `params` it receives flow straight through to `HomePage`.

There is no `app/layout.tsx`: with every route under `/[locale]`, the locale layout *is* the root layout, which is what lets `<html lang>` be the actual language rather than a guess.

## 🚀 Running it

From the repo root:

```bash
bun run portfolio          # dev server on http://localhost:3001
bunx turbo run build --filter=@resume/portfolio
```

No environment variables, no database, no auth — the app is static apart from the PDF route.

## 🎨 Styling

Tailwind v4 and the shadcn primitives come from [`@resume/ui`](../../packages/ui); `app/globals.css` adds only its `@source` paths and the reveal state. Tokens are defined **once**, in that package — change a colour there and both apps follow.
