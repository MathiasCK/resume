# 📄 Resume

Monorepo for a self-hosted CV and cover letter toolkit — the thing you stop paying resume.io for. Fill in a structured editor, watch the PDF rebuild as you type, download it.

## 📖 Overview

A [Turborepo](https://turbo.build/repo) monorepo on [Bun](https://bun.sh) workspaces. Apps live in `apps/`, shared packages in `packages/`, and tasks run through Turbo from the repo root:

| App | What it is |
| --- | --- |
| [`apps/builder`](apps/builder) | `@resume/builder` — the Next.js builder: structured CV + cover letter editor, live PDF preview that *is* the downloaded file, AI writing help, many saved documents, invite-only auth on Neon. |

| Package | What it is |
| --- | --- |
| [`packages/utils`](packages/utils) | `@resume/utils` — shared helpers (`tryCatch`), consumed straight from source. |

## 📁 Project structure

```
resume/
├── apps/
│   └── builder/              # 📄 @resume/builder — the Next.js app
│       ├── app/              #    routes: /, /editor/[id], /sign-in, /api/*
│       ├── components/       #    editor/ · pdf/ · pages/ · ui/ (shadcn)
│       ├── data/             #    srpc routers + client/server callers
│       ├── hooks/            #    TanStack mutations, editor atoms, AI calls
│       ├── lib/              #    db (Drizzle/Neon) · auth · env · schemas · ai
│       ├── public/fonts/     #    Inter, embedded into every PDF
│       ├── scripts/          #    create-user
│       └── …                 #    see apps/builder/README.md
│
├── packages/
│   └── utils/                # 🧰 @resume/utils — tryCatch
│
├── package.json              # 🧰 Root workspace + Turbo scripts
├── turbo.json                # ⚙️  Turborepo task pipeline
├── tsconfig.base.json        # 🧬 Shared TS config (workspaces extend it)
├── biome.json                # 🧹 Repo-wide formatter + linter
├── bunfig.toml               # 📦 @jsr scope (srpc installs from npm.jsr.io)
└── README.md
```

### Shared config

Config common to every workspace lives at the root:

- [`tsconfig.base.json`](tsconfig.base.json) — shared compiler options; each workspace's `tsconfig.json` extends it and adds its own `target`, `lib`, `jsx` and path aliases (the app uses `~/*`).
- [`biome.json`](biome.json) — repo-wide formatting and linting (tabs, double quotes), respecting `.gitignore`. Biome runs **once from the root** (`bun run lint`) rather than per package, so it picks up the root ignore file instead of walking into `.next`.
- [`bunfig.toml`](bunfig.toml) — points the `@jsr` scope at `npm.jsr.io`; without it `@srpc/core` won't resolve.

## 🚀 Technology stack

- **Runtime / package manager**: [Bun](https://bun.sh) ⚡ · [Turborepo](https://turbo.build/repo)
- **Language**: TypeScript 💙
- **App**: Next.js 16 (App Router, Cache Components) · React 19 · [Tailwind CSS v4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) · [TanStack Query](https://tanstack.com/query) · [Jotai](https://jotai.org) · [dnd-kit](https://dndkit.com)
- **Data / auth**: [srpc](https://jsr.io/@srpc/core) type-safe RPC · [Drizzle ORM](https://orm.drizzle.team) + [Neon](https://neon.tech) Postgres · [Better Auth](https://better-auth.com)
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

Then set up the app's environment and seed an account: see [`apps/builder/README.md`](apps/builder/README.md).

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
bun run builder    # the builder dev server only

bunx turbo run build --filter=@resume/builder
```

The pipeline lives in [`turbo.json`](turbo.json). Each app's build declares the env vars it reads, so Turbo's cache key changes when they do. Turbo's cache (`.turbo`) and `.tsbuildinfo` files are git-ignored.

> `typecheck` depends on `^build` but not on the app's own build. Next generates `LayoutProps` / `PageProps` into `.next/types`, so run `bun run build` (or `bun run dev`) once in a fresh clone before type-checking.

---

## 📚 Per-app docs

Each workspace documents itself. Start there for anything beyond the overview above:

| | |
| --- | --- |
| [`apps/builder/README.md`](apps/builder/README.md) | The document model, the server-component/client-leaf split, the srpc layer, how editing and autosave work, the PDF templates, env vars and deployment. |
| [`packages/utils/README.md`](packages/utils/README.md) | `tryCatch`. |
