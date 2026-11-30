# 📄 @resume/builder

A self-hosted CV and cover letter builder — the thing you stop paying resume.io for. Fill in a structured editor, watch the PDF rebuild as you type, download it. One CV template, one cover letter template, no template carousel.

## ✨ What's in it

- **Live PDF preview** — the preview pane *is* the PDF. One [@react-pdf/renderer](https://react-pdf.org) render is shown in an iframe and handed to the browser on download, so what you see can't drift from what you send. Real vector text, selectable and ATS-readable, A4, Inter embedded from `public/fonts` (no CDN fetch mid-render).
- **Structured editor** — profile, experience, education, skills, languages, links and references, each entry drag-sortable ([dnd-kit](https://dndkit.com)) and whole sections reorderable. References can collapse to a plain "References available on request." Everything autosaves ~800 ms after you stop typing.
- **Photo library** — upload headshots once to [Vercel Blob](https://vercel.com/docs/vercel-blob) and pick one per CV, so a different photo (or none) can go out with each application. Deleting a photo also unsets it on any document still using it, so no CV is left pointing at a dead URL.
- **Matching accents** — six muted accent colours drive the section headings, hairlines, bullets and the photo ring on the CV, and the header rule, headline and subject line on the cover letter. Body text stays near-black, so the page still reads as a professional document and prints fine in greyscale.
- **AI writing help** ([Vercel AI SDK](https://ai-sdk.dev) via [AI Gateway](https://vercel.com/docs/ai-gateway)) — rewrite a bullet, tighten a summary, polish a paragraph; or paste a job ad and draft a whole cover letter grounded in one of your own CVs. The draft lands in an editable box, never straight into the document, and every prompt forbids inventing employers, dates or metrics.
- **Many documents** — duplicate a CV to tailor it per application; CVs and cover letters live side by side.
- **A career library** — the jobs, degrees, skill groups, languages, links and references you keep reusing, written once in both languages. This is the source of truth: the [portfolio](../portfolio) renders straight off it, and a CV is *assembled from* it by picking entries in. Picking copies a snapshot into the document, so tailoring one application never rewrites the website or any other CV.
- **A CMS for the portfolio** — everything the site shows lives here: the library above, the profile it's about, every word on the page, the social links, which sections appear and in what order, the case studies, and which CV document the download button hands out. Saving is live — no deploy, no second repo to keep in step.
- **Invite-only** — no public sign-up. Accounts are seeded from the CLI.

## 📁 Structure

```
apps/builder/
├── app/
│   ├── (app)/                # 🧭 the signed-in shell — AppNav, no URL segment
│   │   ├── page.tsx          #    /          Documents
│   │   ├── library/          #    /library   the career library
│   │   └── portfolio/        #    /portfolio + its own sub-nav
│   │       ├── layout.tsx    #    PortfolioNav: Settings · Translations · Projects
│   │       ├── page.tsx      #    /portfolio/
│   │       ├── translations/
│   │       └── projects/
│   ├── api/
│   │   ├── ai/               # 🤖 rewrite (one-shot) + cover-letter (streamed)
│   │   ├── photo/            # 🖼️  multipart upload → Vercel Blob
│   │   ├── auth/[...all]/    # 🔑 Better Auth
│   │   ├── public/           # 🌍 the portfolio's feed + the CV render (no session)
│   │   └── rpc/[[...rest]]/  # 🔌 mrpc over HTTP
│   ├── editor/[id]/          # ✏️  the editor — outside (app), it owns the window
│   ├── sign-in/              #    also outside: nothing to navigate to yet
│   ├── layout.tsx            # fonts, providers, toaster
│   ├── providers.tsx         # QueryClient → next-themes → Jotai
│   └── globals.css           # 🎨 imports @resume/ui/theme.css, adds @source
├── components/
│   ├── cms/                  # the portfolio's editors: settings, translations,
│   │                         #   projects, library
│   ├── editor/               # the form side: sections, fields, AI buttons, dnd
│   ├── pdf/                  # 📄 the preview panel (templates → @resume/pdf)
│   └── pages/                # one component per route (page.tsx is a re-export)
├── data/
│   ├── routes/               # mrpc routers + the appRouter they compose into
│   ├── rpc.client.ts         # HTTP caller (client components)
│   ├── rpc.server.ts         # in-process caller (server components)
│   └── index.ts              # context, authedProcedure, requireUser
├── hooks/                    # TanStack mutations, editor atoms, autosave, AI
├── lib/
│   ├── db/                   # 🗄️  Drizzle schema + Neon client
│   ├── auth.ts               # Better Auth
│   ├── env.ts                # ✅ env validation
│   ├── resolve-document.ts   # 🔗 fills in a CV's library references
│   └── revalidate.ts         # ♻️  drops this app's caches, then the site's
├── public/fonts/             # Inter, embedded into every PDF
├── scripts/
│   ├── create-user.ts        # seed an account
│   └── seed-cms.ts           # import the portfolio's bundled copy
├── drizzle.config.ts
└── proxy.ts                  # 🔒 cookie-level auth gate
```

Shared helpers live outside the app in [`packages/utils`](../../packages/utils) (`@resume/utils`); `tryCatch` comes from the standalone [`@mckio/utils`](https://www.npmjs.com/package/@mckio/utils).

## 🚀 Technology stack

- **Runtime / package manager**: [Bun](https://bun.sh) ⚡
- **Framework**: Next.js 16 (App Router, Cache Components) · React 19 · TypeScript
- **UI**: [`@resume/ui`](../../packages/ui) — [Tailwind CSS v4](https://tailwindcss.com) (CSS-first config) + [shadcn/ui](https://ui.shadcn.com), shared with the portfolio · [dnd-kit](https://dndkit.com) · [sonner](https://sonner.emilkowal.ski)
- **State / data**: [TanStack Query](https://tanstack.com/query) (mutations) · [Jotai](https://jotai.org) (the live document) · [@mrpc/core](https://github.com/MathiasCK/mrpc) type-safe RPC
- **Storage / auth**: [Drizzle ORM](https://orm.drizzle.team) + [Neon](https://neon.tech) Postgres · [Better Auth](https://better-auth.com)
- **PDF**: [@react-pdf/renderer](https://react-pdf.org)
- **AI**: [Vercel AI SDK](https://ai-sdk.dev) 7 through the [AI Gateway](https://vercel.com/docs/ai-gateway)
- **Tooling**: [Biome](https://biomejs.dev) (tabs, double quotes)

## 📋 Getting started

Install from the repo root (Bun links every workspace into one hoisted `node_modules`):

```bash
bun install
```

Create `apps/builder/.env.local` (see below), then:

```bash
cd apps/builder

bun run db:push                                        # create the tables in Neon
bun run create-user you@example.com <password> "Your Name"
bun run dev                                            # https://localhost:3000
```

Or start it from the root with `bun run builder`.

Sign in at `/sign-in` and hit **New CV**.

## 🧰 Commands

```bash
cd apps/builder

bun run dev          # dev server
bun run build        # production build
bun run start        # serve the build
bun run typecheck    # tsc --noEmit

bun run db:push      # push the Drizzle schema to Neon
bun run db:generate  # generate a SQL migration
bun run db:migrate   # apply migrations
bun run db:studio    # Drizzle Studio

bun run create-user <email> <password> ["Full Name"]   # create one, or reset its password

bun run seed-cms                  # import the portfolio's bundled copy + links into the CMS
bun run seed-cms --only-missing   # fill gaps without overwriting what you've edited
```

## 🔐 Environment ([`lib/env.ts`](lib/env.ts))

Validated with `@t3-oss/env-core` + zod — the schema is the source of truth, so there is no `.env.example`.

| | |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string. Provisioned through the Vercel Marketplace (below), which also sets it on the project for all three environments. |
| `BETTER_AUTH_SECRET` | `openssl rand -base64 32`. Required. |
| `BETTER_AUTH_URL` | **Optional.** Overrides the origin Better Auth signs cookies for. Only needed locally — set it to `https://localhost:3000`, because the dev server runs with `--experimental-https` and the origin has to match exactly. |
| `AI_GATEWAY_API_KEY` | **Optional.** Not needed on Vercel, or locally after `vercel env pull` — the `VERCEL_OIDC_TOKEN` authenticates to the gateway instead. |
| `AI_GATEWAY_MODEL` | **Optional.** Defaults to `anthropic/claude-sonnet-5.5` — any id from [`/v1/models`](https://ai-gateway.vercel.sh/v1/models). |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob token for the photo library. Injected automatically once a Blob store is linked to the project. |
| `PORTFOLIO_URL` | **Optional.** Origin of the portfolio, so a CMS save busts its cache immediately. Without it the site still updates — it just waits for its own cache to lapse. |
| `REVALIDATE_SECRET` | **Optional.** Shared with the portfolio; must match on both sides. Without it no revalidation is sent. |

Without gateway credentials the app still runs; the AI buttons return a clear "not configured" error.

### Why `BETTER_AUTH_URL` is derived, not hardcoded

Better Auth needs the origin the browser is actually on. That is three different values — `localhost`, a one-off preview hostname, and the production domain — so [`lib/env.ts`](lib/env.ts) derives it:

| Where | Origin used |
| --- | --- |
| `BETTER_AUTH_URL` set | that value, always |
| Vercel production | `https://$VERCEL_PROJECT_PRODUCTION_URL` — follows a custom domain once one is attached |
| Vercel preview | `https://$VERCEL_URL` — each deployment's own hostname, so previews can sign in |
| anywhere else | `http://localhost:3000` |

So on Vercel you set **only** `BETTER_AUTH_SECRET`; pinning `BETTER_AUTH_URL` there would break every preview deployment.

### Provisioning

```bash
cd apps/builder

vercel link --project resume                 # create / link the Vercel project
vercel integration add neon --name resume-db # provision Postgres, inject DATABASE_URL
vercel blob create-store resume-photos --access public --yes  # photo storage
vercel env pull                              # write the development vars into .env.local

openssl rand -base64 32 | vercel env add BETTER_AUTH_SECRET production
openssl rand -base64 32 | vercel env add BETTER_AUTH_SECRET preview
```

`vercel env pull` **overwrites** `.env.local`, keeping only keys that don't exist in Vercel — so re-add `BETTER_AUTH_URL` afterwards if you lose it. The pulled `VERCEL_OIDC_TOKEN` expires after about 12 hours; re-run `vercel env pull` when the AI features start returning auth errors.

## 🧭 Architecture

### The document model is one zod schema

[`@resume/schemas`](../../packages/schemas) defines the CV and cover letter shapes, their defaults and their factories — a package rather than a file in this app, because the portfolio renders the same documents. The database stores a document as `kind` + a single `jsonb` body ([`lib/db/schema.ts`](lib/db/schema.ts)), re-parsed against that schema on every read *and* every write — so a stale client can't persist a shape the templates don't understand, and adding a field to a template never needs a migration.

> Nested objects use zod 4's `.prefault({})`, not `.default({})`: `default` short-circuits parsing and would hand back a literal `{}`, leaving `profile.firstName` undefined.

### Server components fetch, client leaves interact

Pages are server components that call the in-process RPC caller and pass plain data down; `"use client"` sits on the leaves that genuinely need hooks (the editor shell, dropdowns, forms, the preview). Each page component follows the `Unsuspended*` convention — the exported component wraps the real one in `<Suspense>` with a matching `*Skeleton`, which is what `cacheComponents` wants for anything that reads a session. Route files are one-line re-exports: `export { DocumentsPage as default } from "~/components/pages/documents-page"`.

### mrpc, and the auth gap closed

`import { rpc } from "#rpc"` resolves through the `imports` map in `package.json`: the `react-server` condition gets [`data/rpc.server.ts`](data/rpc.server.ts) (in-process, no HTTP hop), everything else gets [`data/rpc.client.ts`](data/rpc.client.ts) (HTTP to `/api/rpc`). Both are annotated `RouterClient<typeof appRouter>`, so the two transports drifting apart is a compile error rather than a runtime surprise — and mrpc's own wire format carries `Date` across HTTP, so there is no transformer to configure.

Both callers build their context from a real Better Auth session. Every procedure is built from `authedProcedure`, whose middleware rejects a sessionless caller, and handlers that need the id their query is scoped by ask `requireUser(context)` for it — mrpc middleware guards but can't narrow the context, so the id is fetched rather than injected. There is no `internal: true` escape hatch — `/api/rpc` is reachable by anyone, so the procedures authenticate themselves. The route handlers under `/api/ai` aren't behind mrpc at all and check `auth.api.getSession` by hand.

Inputs are zod schemas on `.input()`, validated *after* the middleware chain: an anonymous caller sending junk gets a `401`, not a `400` describing the input shape.

### The CMS is the same database, one layer up

Three tables back it: `message` (one row per key per language, flat, with the dots in the key doing the nesting), `setting` (one JSONB value per key, validated by its own zod schema — `site` is the only key so far), and `project`. A fourth, `library_entry`, holds the career library. All four follow the same no-migration bargain as `document.content`.

Message values are stored flat but arrays survive the round trip as numeric segments — `hero.lines.0`, `about.stats.1.label` — so the editor stays one input per row while a paragraph can still be added or dropped by adding or deleting a key. [`flattenMessages` / `nestMessages`](../../packages/utils/src/messages.ts) are the pair.

The portfolio never touches this database. It reads one endpoint, [`/api/public/content/[locale]`](app/api/public/content/[locale]/route.ts), which assembles the library flattened into that language, the catalog, the settings and the live projects into a single payload — one request rather than four, because the site needs all of it to render a page and four round trips would just be four chances for a partial render. Like the public CV render it has no session check: nothing in it isn't already on the page it feeds.

**The CV is downstream.** The page is rendered from the library, never from a document — a document is involved in exactly one way, as the file `cvUrl` points at. That direction is deliberate: a CV rewritten for one employer must not be able to change what the website says about you.

### Saving is live, and busts two caches

Every CMS write funnels through [`lib/revalidate.ts`](lib/revalidate.ts), which drops **both** the builder's own `unstable_cache` layers behind that endpoint (`setting:site`, `messages:<locale>`, `projects`) and the portfolio's cached copy of the assembled payload (`content:<locale>`, over an authenticated webhook). Busting only the second would have the site re-fetch and be handed the same stale payload.

The outbound call is awaited but never throws: if the portfolio is mid-deploy or no secret is configured, the save still succeeded and the stale page lives out its cache.

### The library is copied into documents, not referenced

A library entry is written in every language; a document is written in one, which it records as `content.locale`. Picking flattens the entry into that language and gives it a fresh id, keeping `sourceId` as a breadcrumb. A copy rather than a live reference, because a CV written for one employer should be free to trim a bullet without that edit propagating everywhere.

The page is the opposite: [`resolveLibrary`](../../packages/schemas/src/cms.ts) flattens the same entries for the portfolio but keeps each row's own id, because those are being *read* rather than picked — the id should be stable across languages and renders.

`content.locale` also drives the PDF: section headings, month names and the references line now follow the document rather than defaulting to English.

### Photos live outside the document

A photo is a row in a `photo` table plus a public blob; the document stores only the chosen URL in `profile.photoUrl`. That keeps the autosave payload small — a base64 image in the JSONB body would travel on every keystroke — and lets one upload be reused across CVs. Uploads go through [`app/api/photo`](app/api/photo/route.ts) (session-gated, 4 MB cap to stay under the Function body limit, namespaced `photos/<userId>/` so one account can't touch another's), while listing and deletion are mrpc procedures. Deletion unsets the URL on any document referencing it in the same transaction-ish pass, then removes the blob.

The store is **public**: blob URLs are unguessable but not access-controlled, which is the same exposure as the photo on a CV you email out. A private store would mean presigning a URL on every preview render.

### Editing: one atom, two readers

Opening a document seeds a Jotai atom from the server render ([`hooks/useEditor.ts`](hooks/useEditor.ts)). The form writes to it, the PDF preview reads from it, and an effect persists it ~800 ms after the last change, skipping the first write after hydration so merely opening a document never marks it as edited. The preview debounces separately (~400 ms) and keeps the previous render on screen while the next one builds, so the pane never blanks mid-keystroke. Save state (`dirty → saving → saved`) is its own atom, shown in the header.

### PDF

The templates live in [`@resume/pdf`](../../packages/pdf); this app keeps only the preview that drives them ([`components/pdf`](components/pdf)). They render under Node as well as in the browser — the font paths resolve to `public/fonts` either way — which is exactly how the portfolio serves a downloadable CV from a route handler. In this app the renderer is loaded with `next/dynamic` + `ssr: false`, because pdfkit and its reconciler are browser-only.

### Deployment

Vercel, with the repo root as the project root and `apps/builder` as the app — `next.config.ts` sets `outputFileTracingRoot` to the workspace root so tracing picks up the hoisted `node_modules`. Set the env vars above (`BETTER_AUTH_URL` → the deploy URL), connect a Neon database, and run `bun run db:push` once against it. The app is `noindex` by default — it's yours, not a product.
