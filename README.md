# 📄 Resume

Monorepo for a self-hosted CV and cover letter toolkit — the thing you stop paying resume.io for. Fill in a structured editor, watch the PDF rebuild as you type, download it. Then let the portfolio site hand that same PDF to anyone who asks.

## 📖 Overview

A [Turborepo](https://turbo.build/repo) monorepo on [Bun](https://bun.sh) workspaces. Apps live in `apps/`, shared packages in `packages/`, and tasks run through Turbo from the repo root:

| App | What it is |
| --- | --- |
| [`apps/builder`](apps/builder) | `@resume/builder` — the Next.js builder: structured CV + cover letter editor, live PDF preview that *is* the downloaded file, AI writing help, many saved documents, invite-only auth on Neon. |
| [`apps/portfolio`](apps/portfolio) | `@resume/portfolio` — the personal site: one scroll-animated Astro page (GSAP) telling the CV's story in English or Norwegian, with a "Download CV" button that links the chosen version, in the chosen language, rendered on demand by the builder. |
| [`apps/worker`](apps/worker) | `@resume/worker` — the revalidation hub: a Cloudflare Worker that takes the builder's "this changed" call, queues it, and fans it out to every site that renders the content, with retries. |

| Package | What it is |
| --- | --- |
| [`packages/i18n`](packages/i18n) | `@resume/i18n` — the locale setup: the locale list both apps validate against, plus next-intl routing and proxy helpers for the Next app. |
| [`packages/schemas`](packages/schemas) | `@resume/schemas` — what a CV and a cover letter *are*: zod schemas, inferred types, accents, factories. |
| [`packages/pdf`](packages/pdf) | `@resume/pdf` — the printed templates. One per document kind, shared by both apps. |
| [`packages/ui`](packages/ui) | `@resume/ui` — the design system: one Tailwind theme, one set of shadcn primitives. |
| [`packages/utils`](packages/utils) | `@resume/utils` — shared helpers (`cn`, date and slug formatting, message flattening). |

Everything shared lives in `packages/`, consumed straight from source with no build step. The rule the repo follows: **if both apps need it, it is not allowed to live in an app.**

The one shared helper that is *not* a workspace package is [`@mckio/utils`](https://www.npmjs.com/package/@mckio/utils) — `tryCatch`, published separately and installed per app, since it is useful well outside this repo.

## 📁 Project structure

```
resume/
├── apps/
│   ├── builder/              # 📄 @resume/builder — the editor *and* the CMS
│   │   ├── app/              #    (app)/ shell · editor/[id] · sign-in · api/*
│   │   ├── components/       #    cms/ · editor/ · pdf/ (preview) · pages/
│   │   ├── data/             #    mrpc routers + client/server callers
│   │   ├── hooks/            #    TanStack mutations, editor atoms, autosave
│   │   ├── lib/              #    db (Drizzle/Neon) · auth · env · revalidate
│   │   ├── public/fonts/     #    Inter, embedded into every PDF
│   │   ├── scripts/          #    create-user · seed-cms
│   │   └── …                 #    see apps/builder/README.md
│   │
│   ├── portfolio/            # ✨ @resume/portfolio — the personal site (Astro)
│   │   ├── astro.config.ts   #    server output · Vercel adapter · env · i18n · fonts
│   │   ├── src/pages/        #    / → /en · /[locale] · /api/revalidate
│   │   ├── src/components/   #    sections/ · ui/ (the motion primitives)
│   │   ├── src/messages/     #    en.json · no.json — UI copy, CMS merges over
│   │   ├── src/scripts/      #    motion.ts — the only JS that reaches the browser
│   │   ├── src/lib/content.ts#    the CMS feed and the cache behind it
│   │   └── …                 #    see apps/portfolio/README.md
│   │
│   └── worker/               # ⚡ @resume/worker — the revalidation hub
│       ├── src/index.ts      #    POST /revalidate → queue → fan out, retried
│       ├── wrangler.jsonc    #    Cloudflare config + queue bindings
│       └── …                 #    see apps/worker/README.md
│
├── packages/
│   ├── i18n/                 # 🌍 @resume/i18n — locales, next-intl, proxy helpers
│   ├── schemas/              # 🧬 @resume/schemas — the document shape (zod)
│   ├── pdf/                  # 🖨️  @resume/pdf — the printed templates
│   ├── ui/                   # 🎨 @resume/ui — theme.css + shadcn primitives
│   └── utils/                # 🧰 @resume/utils — cn, formatting, messages
│
├── package.json              # 🧰 Root workspace + Turbo scripts
├── turbo.json                # ⚙️  Turborepo task pipeline
├── tsconfig.base.json        # 🧬 Shared TS config (workspaces extend it)
├── biome.json                # 🧹 Repo-wide formatter + linter
└── README.md
```

### Shared config

Config common to every workspace lives at the root:

- [`tsconfig.base.json`](tsconfig.base.json) — shared compiler options; each workspace's `tsconfig.json` extends it and adds its own `target`, `lib`, `jsx` and path aliases (the app uses `~/*`).
- [`biome.json`](biome.json) — repo-wide formatting and linting (tabs, double quotes), respecting `.gitignore`. Biome runs **once from the root** (`bun run lint`) rather than per package, so it picks up the root ignore file instead of walking into `.next`.

## 🚀 Technology stack

- **Runtime / package manager**: [Bun](https://bun.sh) ⚡ · [Turborepo](https://turbo.build/repo)
- **Language**: TypeScript 💙
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com), one theme shared by both apps
- **Builder**: Next.js 16 (App Router, Cache Components) · React 19 · [TanStack Query](https://tanstack.com/query) · [Jotai](https://jotai.org) · [dnd-kit](https://dndkit.com) · [next-intl](https://next-intl.dev)
- **Portfolio**: [Astro](https://astro.build) 7, server output on the Vercel adapter, zero framework JS · [GSAP](https://gsap.com) + ScrollTrigger in one script · [use-intl](https://next-intl.dev) (`/en`, `/no`)
- **Data / auth**: [@mrpc/core](https://github.com/MathiasCK/mrpc) type-safe RPC · [Drizzle ORM](https://orm.drizzle.team) + [Neon](https://neon.tech) Postgres · [Better Auth](https://better-auth.com)
- **PDF**: [@react-pdf/renderer](https://react-pdf.org)
- **AI**: [Vercel AI SDK](https://ai-sdk.dev) 7 through the [AI Gateway](https://vercel.com/docs/ai-gateway)
- **Tooling**: [Biome](https://biomejs.dev) (tabs, double quotes)

## 📋 Prerequisites

- [Bun](https://bun.sh)
- A [Neon](https://neon.tech) Postgres database
- A [Vercel AI Gateway](https://vercel.com/docs/ai-gateway) key for the AI features (optional — the app runs without it)

Install everything from the repo root — Bun links all workspaces into a single hoisted `node_modules`:

```bash
bun install
```

Then set up the builder's environment and seed an account: see [`apps/builder/README.md`](apps/builder/README.md). The portfolio needs one variable — `BUILDER_URL`, pointing at that builder — and a `mkcert` certificate if you want HTTPS locally: see [`apps/portfolio/README.md`](apps/portfolio/README.md).

## 🧰 Monorepo (Turborepo)

Tasks run through [Turborepo](https://turbo.build/repo) from the root and fan out to every workspace that defines them:

```bash
bun run dev        # turbo run dev        → every dev server (persistent)
bun run build      # turbo run build      → every app build
bun run typecheck  # turbo run typecheck  → type-checks each workspace
bun run lint       # biome check .        → the whole repo, one pass
bun run format     # biome check --write .
```

Convenience shortcuts and per-app filters:

```bash
bun run builder    # the builder dev server only   (https://localhost:3000)
bun run portfolio  # the portfolio dev server only (https://localhost:8080)

bunx turbo run build --filter=@resume/portfolio
```

The pipeline lives in [`turbo.json`](turbo.json). Each app's build declares the env vars it reads, so Turbo's cache key changes when they do. Turbo's cache (`.turbo`) and `.tsbuildinfo` files are git-ignored.

> `typecheck` depends on `^build` but not on the app's own build. Next generates `LayoutProps` / `PageProps` into `.next/types`, so run `bun run build` (or `bun run dev`) once in a fresh clone before type-checking the builder. The portfolio opts out of that dependency — `astro check` syncs its own types first.

> Biome only sees the frontmatter of an `.astro` file, so `noUnusedVariables` and `noUnusedImports` are turned off for them in [`biome.json`](biome.json) — everything used in a template would otherwise read as dead. `astro check` catches those for real.

---

## 📚 Per-app docs

Each workspace documents itself. Start there for anything beyond the overview above:

| | |
| --- | --- |
| [`apps/builder/README.md`](apps/builder/README.md) | The document model, the server-component/client-leaf split, the mrpc layer, how editing and autosave work, env vars and deployment. |
| [`apps/portfolio/README.md`](apps/portfolio/README.md) | The sections, the `data-*` motion layer and the reduced-motion gate, how the CMS feed is cached and busted, the env vars and how to run it. |
| [`apps/worker/README.md`](apps/worker/README.md) | Why revalidation goes through a queue, the endpoints, the secrets and queue bindings, and how to add another site to the fan-out. |
| [`packages/i18n/README.md`](packages/i18n/README.md) | The locales, the entry points, and where the locale comes from. The next-intl entry points are the builder's; the portfolio uses the root export only. |
| [`packages/schemas/README.md`](packages/schemas/README.md) | The document schema, the localized section labels, and why it is a package. |
| [`packages/pdf/README.md`](packages/pdf/README.md) | The templates, server vs. browser rendering, and the font requirement. |
| [`packages/ui/README.md`](packages/ui/README.md) | The theme, the `@source` rule Tailwind needs, and adding a shadcn component. |
| [`packages/utils/README.md`](packages/utils/README.md) | `cn`, date formatting, message flattening. |
