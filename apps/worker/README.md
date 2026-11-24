# ⚡ `@resume/worker`

The revalidation hub. The CMS says *what* changed; this Worker knows *who*
renders it and keeps telling them until they have heard.

```
@resume/builder            @resume/worker              @resume/portfolio
───────────────            ──────────────              ─────────────────
save
  └─ drop own caches
  └─ POST /revalidate ───▶ queue a job
                           202 ◀── returns immediately
                             │
                           consumer (batched, retried)
                             └─ GET /api/revalidate?tag=… ───▶ drop cache
```

## 🤔 Why a queue, not a direct call

The builder used to call the portfolio itself, once, fire-and-forget. Two
things went wrong with that:

- **A single attempt.** The common failure is a site mid-deploy, which takes
  the better part of a minute — longer than a request can reasonably wait, so
  the revalidation was simply lost and the site stayed stale until the next
  save.
- **Autosave storms.** The Library editor saves on every pause in typing, so a
  minute of editing fired a fan-out per keystroke-pause, each one a full
  regeneration downstream.

A queue fixes both. Delivery outlives the request and retries for as long as it
takes, and a batch collapses a hundred "content changed" jobs into one
revalidation per tag.

## 🔌 Endpoints

| | |
| --- | --- |
| `GET /health` | liveness, no auth |
| `POST /revalidate` | `Authorization: Bearer $WORKER_SECRET`, body `{ "tags": ["content:en"] }` → `202` |

Both secrets are compared in constant time, hashed first so a difference in
length isn't observable either.

## 🔐 Configuration

Non-secret settings live in [`wrangler.jsonc`](wrangler.jsonc); `PORTFOLIO_URL`
is there rather than in the dashboard so the fan-out targets are visible in the
repo.

| secret | what it is |
| --- | --- |
| `WORKER_SECRET` | what the builder presents to this Worker |
| `REVALIDATE_SECRET` | what this Worker presents to the portfolio — must match the portfolio's own |

```bash
wrangler secret put WORKER_SECRET
wrangler secret put REVALIDATE_SECRET
```

Locally they come from `.env` (gitignored) — copy [`.env.example`](.env.example)
and run `bun run types`, which folds them into the generated `Env`.

> `.env`, not `.dev.vars`: Wrangler reads either, but defining `.dev.vars`
> makes it ignore `.env` entirely. One file, matching the other apps.

## 🚀 First deploy

The queues have to exist before the Worker that binds them:

```bash
wrangler queues create resume-revalidation
wrangler queues create resume-revalidation-dlq
bun run deploy
```

A job that fails five times lands in `resume-revalidation-dlq` rather than
disappearing — that queue is the record of anything that never got through.

## 🧰 Commands

```bash
bun run dev        # wrangler dev
bun run deploy     # wrangler deploy
bun run types      # regenerate worker-configuration.d.ts after a config change
bun run typecheck  # tsc --noEmit
```

`worker-configuration.d.ts` is generated and committed, so typecheck works on a
fresh clone without running Wrangler. It is never hand-edited, and Biome skips
it.

## 🧭 Adding another site

One entry in `targetsFor`, one `vars` key for its origin. Anything that
exposes an authenticated `/api/revalidate?tag=` can be a target — the Worker
has no idea it is talking to Next.js.
