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

The wiring is [`@resume/i18n`](../../packages/i18n). The catalog itself comes from the CMS — edited in the builder under **Translations**, fetched with the rest of the content and merged over [`messages/*.json`](messages), which are now the build-time fallback rather than the source.

Career data is translated separately: a library entry holds every language at once, and the feed flattens it into the one being read. So a role is one entry with two titles, not two entries.

The locale is read **once**, from `params`, and handed down as a prop:

```tsx
const { locale } = await params;   // components/pages/home-page.tsx

<Experience locale={locale} />
```

Nothing calls `getLocale()` deep in the tree. That is deliberate: reading the locale back out of the request store counts as runtime data under `cacheComponents`, and would stop both languages from being prerendered. For the same reason the layout reads its catalog off the content payload rather than through `getMessages()`. The build output should show `○ /en` and `○ /no` as static — if it ever shows `ƒ`, something started reading the request again.

The switcher ([`components/locale-switcher.tsx`](components/locale-switcher.tsx)) uses next-intl's `router.replace(pathname, { locale })`, so changing language keeps you on the same page rather than sending you home.

## ⬇️ Download CV

One button, one file. The URL arrives in the content payload as `cvUrl`, pointing at the builder's public render of whichever document is chosen under **Site → Downloadable CV**:

```
{builder}/api/public/cv/{documentId}
  →  renderToBuffer(<ResumeDocument content={…} />)
```

Because it renders [`@resume/pdf`](../../packages/pdf) on demand — the **same** template the builder previews — there is no exported file lying around to go stale. Section headings, month names and the references line follow the document's own `content.locale`.

Nothing renders when no document is chosen: [`DownloadCv`](components/download-cv.tsx) returns `null` on a missing URL rather than linking to a 404.

## 📝 The data

Nothing on this page is authored here. It all comes from the CMS in [`@resume/builder`](../builder), over one request per language:

```
GET {NEXT_PUBLIC_BUILDER_URL}/api/public/content/{locale}
```

| In the payload | Edited in the builder under |
| --- | --- |
| `experience`, `education`, `skills`, `languages` | **Library** — written once in both languages, flattened into this one by the feed |
| `site.profile` | **Site → Profile** — the name, email and location the page shows |
| `messages` | **Translations** — every readable string that isn't career data |
| `site.socials`, `site.sections`, `site.available` | **Site** — footer links, which sections appear and in what order |
| `projects` | **Projects** — only the ones flipped live |
| `cvUrl` | **Site → Downloadable CV** — the document the download button hands out |

**The library, not a CV, is what the page renders.** CV documents are assembled *from* the library, so they sit downstream — a CV rewritten for one employer can't change what the site says. The only thing a document contributes here is `cvUrl`.

### When the CMS can't be reached

[`data/fallback/`](data/fallback) holds the content as it was when the build was cut, and [`lib/content.ts`](lib/content.ts) falls back to it on any failure — a builder mid-deploy, a sleeping database, a preview with no CMS behind it. It is the real page, not a placeholder, so an unreachable builder costs freshness rather than the site. It is also what a fresh environment serves before anything is seeded, which is what lets `bun run seed-cms` import *from* here instead of from a fixture that would immediately drift.

The merge is per-field: a message key nobody has translated still renders the words that shipped, and an empty library list means "nothing entered yet" rather than "this person has no education".

### Staying fresh

[`getContent`](lib/content.ts) is cached by tag, not by time — the builder calls [`/api/revalidate`](app/api/revalidate/route.ts) the moment anything is saved, so the page is as fresh as the last edit without polling for changes that mostly never come. `REVALIDATE_SECRET` must match on both sides; without it the route refuses everything rather than trusting an empty string.

Both languages still prerender — the build output should show `○ /en` and `○ /no`. If it ever shows `ƒ`, something started reading the request again.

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
