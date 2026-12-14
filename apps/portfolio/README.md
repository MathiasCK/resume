# ✨ `@resume/portfolio`

The personal site. A single scrolling page that tells the same story the CV does — in **English or Norwegian** — and hands the visitor that CV as a PDF, in the language they're reading, rendered on demand by the builder from the very same data.

Built with [Astro](https://astro.build): the page is HTML the server wrote, and the only JavaScript that reaches the browser is the motion layer. No framework runtime, no hydration, no islands.

## 🧭 The page

| Section | What it does |
| --- | --- |
| **Hero** | Name, headline, the availability line and the local time in Oslo, over a ticker cycling the headline stack. Masked line reveal, a grid that fades at the edges, and a soft glow that follows the cursor. Recedes as the page scrolls past it. |
| **About** | The short version in prose, plus four stat tiles. |
| **Experience** | A timeline whose rail draws itself as you scroll. One entry per role from the library. |
| **Skills** | The library's skill groups as rows of chips. |
| **Background** | Education, and languages with a level bar that fills on entry. |
| **Hobbies** | Only when **Site → Show hobbies** is on *and* the library has some. |
| **Projects** | The ones flipped live, each with its own links — site, repo, write-up. |
| **Contact** | Email, socials, a second download button, and an endless marquee. |

A fixed header carries the section nav (which highlights whatever you're reading), the language links, the download button, and a hairline progress bar.

**Content is the only thing that puts a section on the page.** Empty the Skills tab and the Skills section goes; fill it and it comes back. There is no visibility switch that can disagree with what was actually entered — hobbies are the single exception, because they belong on a CV by default and on a portfolio only if asked for.

## 🌍 Two languages

Every page lives under a locale: `/en` and `/no`. A bare `/` is redirected to the default by [`src/pages/index.astro`](src/pages/index.astro) — temporarily, because which locale is "default" is configuration and a permanent redirect would outlive a change to it.

The page itself is [`src/pages/[locale]/index.astro`](src/pages/[locale]/index.astro). An unknown prefix is a 404, not a guess.

| | |
| --- | --- |
| Locales, labels, `isLocale` | [`@resume/i18n`](../../packages/i18n) — the same list the builder validates against |
| `t()` and `t.raw()` | [`use-intl`](https://next-intl.dev) — next-intl's framework-agnostic core, so the call sites read exactly as they did |
| The catalog | The CMS, merged over [`src/messages/*.json`](src/messages) |

[`src/lib/i18n.ts`](src/lib/i18n.ts) is the whole wiring: `getTranslations(locale, namespace)` builds a translator from the catalog that came down with the content, so a section reads its words exactly where it reads its data.

```astro
const t = await getTranslations(locale, "experience");
const { experience } = await getContent(locale);
```

The locale is read **once**, from `Astro.params`, and handed down as a prop. Nothing reads it back out of the request deeper in the tree.

Career data is translated separately: a library entry holds every language at once, and the feed flattens it into the one being read. So a role is one entry with two titles, not two entries.

Switching language is a plain link to the other prefix of the path you're already on ([`locale-switcher.astro`](src/components/locale-switcher.astro)) — no dropdown, no router, and it works before any JavaScript has loaded.

## ⬇️ Download CV

One button, one file. The URL arrives in the content payload as `cvUrl`, pointing at the builder's public render of whichever document is chosen under **Site → Downloadable CV**:

```
{builder}/api/public/cv/{documentId}
  →  renderToBuffer(<ResumeDocument content={…} />)
```

Because the builder renders [`@resume/pdf`](../../packages/pdf) on demand — the **same** template it previews — there is no exported file lying around to go stale. This app does not render PDFs at all; it links to the one that does.

Nothing renders when no document is chosen: [`DownloadCv`](src/components/download-cv.astro) draws nothing on a missing URL rather than linking to a 404.

## 📝 The data

Nothing on this page is authored here. It all comes from the CMS in [`@resume/builder`](../builder), over one request per language:

```
GET {BUILDER_URL}/api/public/content/{locale}
```

| In the payload | Edited in the builder under |
| --- | --- |
| `experience`, `education`, `skills`, `languages`, `hobbies`, `links` | **Library** — written once in both languages, flattened into this one by the feed |
| `site.profile` | **Site → Profile** — the name, email and location the page shows |
| `site.available`, `site.showHobbies`, `site.contactEmail`, `site.ogImageUrl` | **Site** |
| `messages` | **Translations** — every readable string that isn't career data |
| `projects` | **Projects** — only the ones flipped live |
| `cvUrl` | **Site → Downloadable CV** — the document the download button hands out |

**The library, not a CV, is what the page renders.** CV documents are assembled *from* the library, so they sit downstream — a CV rewritten for one employer can't change what the site says. The only thing a document contributes here is `cvUrl`.

### Caching and freshness

[`src/lib/content.ts`](src/lib/content.ts) holds one payload per language in memory. Astro has no tag cache of its own, so that map *is* the cache:

- `getContent(locale)` serves the held payload, or fetches and holds it.
- Concurrent first requests share one fetch rather than racing — one `inflight` promise per language.
- `dropContent(locale)` is what "revalidate" means here.

Freshness comes from the revalidation call, not from a timer. The hour-long `MAX_AGE_MS` is the backstop: it only decides how long a *missed* call can go unnoticed.

### When the CMS can't be reached

A refresh that fails falls back to the **last payload this process actually fetched**, loudly, on `console.error`. With nothing held, the request fails with a 500.

There is deliberately no copy of the career data in this repo to fall back to. A silent fallback is indistinguishable from a working site, which is how a misconfigured origin went unnoticed while the page served month-old content. The one thing allowed to stand in is something this process fetched itself, and even that announces itself in the logs.

UI copy is the other exception. [`src/messages/*.json`](src/messages) ship with the build and the CMS catalog is merged *over* them, so a key added in code renders before anyone has translated it. Those are labels and headings — never career data.

## 🔄 `/api/revalidate`

[`src/pages/api/revalidate.ts`](src/pages/api/revalidate.ts) is an ordinary Astro endpoint. The wire protocol is unchanged from the Next version — the builder and [`@resume/worker`](../worker) needed no edits:

```
GET /api/revalidate?tag=content:en&tag=content:no
Authorization: Bearer $REVALIDATE_SECRET
```

The handler itself is the shared [`createRevalidateHandler`](../../packages/utils/src/revalidate.ts) from `@resume/utils` — the same one the Next app used. Only what a tag *does* is app-specific:

| | Next | Astro |
| --- | --- | --- |
| Store | `"use cache"` + `cacheTag` | a `Map<Locale, Content>` in `lib/content.ts` |
| `?tag=content:en` | `revalidateTag("content:en")` | `dropContent("en")` |
| `?path=…` | `revalidatePath(path)` | logged, then ignored — pages are rendered per request from that map, so a path carries no separate cache |

Without `REVALIDATE_SECRET` the route answers `503` to everything rather than trusting an empty string.

> ⚠️ **The cache lives in the process, and on Vercel there is more than one.** A revalidate call only reaches the invocation that answered it; every other warm one sits on its own copy until the hour-long backstop in `src/lib/content.ts` expires. The site is never wrong, only late — but it is late by up to an hour, not by the seconds the CMS save implies. Moving the map behind something shared is what closes that gap.

## 🎬 Motion

GSAP with ScrollTrigger, in exactly one client script: [`src/scripts/motion.ts`](src/scripts/motion.ts), imported once by [`base-layout.astro`](src/layouts/base-layout.astro).

Components stay plain HTML and mark themselves with a `data-*` attribute; the script finds them on load and wires the behaviour. Nothing else ships JavaScript.

Every animation goes through `withMotion(build, settle)`, which runs `build` only under `(prefers-reduced-motion: no-preference)` and otherwise calls `settle` to put the elements straight into their finished state. **Reduced motion is not something a component can forget.**

| Component | Hook | What it does |
| --- | --- | --- |
| [`reveal.astro`](src/components/ui/reveal.astro) | `data-reveal` | Fades its contents up on entry. `stagger` animates its direct children one by one instead. |
| [`reveal-lines.astro`](src/components/ui/reveal-lines.astro) | `data-reveal-lines` | The masked line reveal. Breaks are authored, never measured. |
| [`magnetic.astro`](src/components/ui/magnetic.astro) | `data-magnetic` | Lets its child lean towards the cursor. Fine pointers only. |
| [`marquee.astro`](src/components/ui/marquee.astro) | `data-marquee` | An endless band — the track is rendered twice and shifted by half its width, so the seam never shows. |
| [`timeline-rail.astro`](src/components/ui/timeline-rail.astro) · [`language-bar.astro`](src/components/ui/language-bar.astro) | `data-timeline-rail` · `data-language-bar` | Scrubbed and triggered bars. |
| [`scroll-progress.astro`](src/components/ui/scroll-progress.astro) | `data-scroll-progress` | The hairline under the header. Not gated on motion preference — it tracks the scrollbar rather than animating on its own. |
| [`stack-ticker.astro`](src/components/ui/stack-ticker.astro) | `data-stack-ticker` | Rolls through the headline stack one word at a time. Its words come from the library's two leading skill groups, so the hero can never advertise something the page doesn't also list. |
| [`local-time.astro`](src/components/ui/local-time.astro) | `data-local-time` | The clock in Oslo. Rendered as `--:--:--` and filled on load, since a clock is the one thing that cannot be served from a cache. |

The hidden start states live in CSS (`[data-reveal]`, `[data-line]` in [`src/styles/global.css`](src/styles/global.css)) rather than in JavaScript, so nothing flashes before GSAP loads — and a reduced-motion or no-JS visitor never sees them hidden at all.

## 🧱 Structure

```
apps/portfolio/
├── astro.config.ts             # server output · Vercel adapter · env schema · i18n · fonts · HTTPS
├── src/
│   ├── pages/
│   │   ├── index.astro         #  /        → /en
│   │   ├── [locale]/index.astro#  /en, /no → the page
│   │   └── api/revalidate.ts   #  the cache bust the builder calls
│   ├── layouts/
│   │   └── base-layout.astro   # <html lang>, fonts, metadata, the motion script
│   ├── components/
│   │   ├── sections/           # hero · about · experience · skills · background · hobbies · projects · contact · site-header
│   │   ├── ui/                 # the motion primitives above + section shell
│   │   ├── download-cv.astro   # the one button
│   │   ├── locale-switcher.astro
│   │   └── icon.astro          # six inlined Lucide glyphs
│   ├── lib/
│   │   ├── content.ts          # the CMS feed and the cache behind it
│   │   ├── i18n.ts             # getTranslations(locale, namespace)
│   │   └── constants.ts        # section order, cache-tag names
│   ├── messages/               # en.json · no.json — the build-time copy the CMS merges over
│   ├── scripts/motion.ts       # the only JavaScript that reaches the browser
│   └── styles/global.css       # the shared theme + @source + the reveal start states
└── certificates/               # local HTTPS, git-ignored
```

Every `.astro` file is server-rendered. There is no `src/components/*.tsx` and no framework integration — if something needs to run in the browser it gets a `data-*` hook and a few lines in `motion.ts`.

## 🚀 Running it

From the repo root:

```bash
bun run portfolio          # dev server on https://localhost:8080
bunx turbo run build --filter=@resume/portfolio
```

The dev server is HTTPS, reusing a [`mkcert`](https://github.com/FiloSottile/mkcert) certificate from `certificates/` and falling back to the builder's. Without either it serves HTTP and tells you the command to fix it:

```bash
mkcert -install
mkcert -key-file apps/portfolio/certificates/localhost-key.pem \
       -cert-file apps/portfolio/certificates/localhost.pem \
       localhost 127.0.0.1 ::1
```

`astro dev` may detach when it is not attached to a terminal — `bunx astro dev status`, `logs` and `stop` are how you reach it then.

The build is a server, not a folder of HTML. [`@astrojs/vercel`](https://docs.astro.build/en/guides/integrations-guide/vercel/) writes it as a Vercel Build Output bundle under `.vercel/output`, so there is no `entry.mjs` to run by hand — `astro preview` is how you look at a build locally:

```bash
bun run --filter=@resume/portfolio build
bun run --filter=@resume/portfolio preview
```

## 🔐 Environment

Declared in [`astro.config.ts`](astro.config.ts) under `env.schema` and imported from `astro:env/server`, so a missing or malformed value is a startup error rather than `undefined` three layers down.

| Variable | Required | What it is |
| --- | --- | --- |
| `BUILDER_URL` | ✅ | Origin of the builder, which is also the CMS. Validated as a URL. |
| `REVALIDATE_SECRET` | — | Shared with the builder. Without it `/api/revalidate` answers `503`. |

> ⚠️ This was `NEXT_PUBLIC_BUILDER_URL`. It is read on the server only, so the prefix was both wrong and misleading. **Rename it wherever the app is deployed.**

`NODE_TLS_REJECT_UNAUTHORIZED=0` is set by the dev script only, so the content fetch trusts the builder's own self-signed certificate.

## 🎨 Styling

Tailwind v4 through [`@tailwindcss/vite`](https://tailwindcss.com/docs/installation/using-vite), and the tokens come from [`@resume/ui`](../../packages/ui); `src/styles/global.css` adds only its `@source` path and the reveal start states. Change a colour in that package and both apps follow.

The one primitive this app borrows is [`buttonVariants`](../../packages/ui/src/components/button-variants.ts) — the shadcn button's classes, split out of the React component so a plain `<a>` here and a `<Button>` in the builder stay the same button.

Fonts are Geist and Geist Mono through Astro's [font API](https://docs.astro.build/en/guides/fonts/): self-hosted, preloaded, and exposed as the same `--font-geist-sans` / `--font-geist-mono` variables the shared theme already maps to `font-sans` and `font-mono`.
