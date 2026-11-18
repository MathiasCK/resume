# 🧰 `@resume/utils`

Shared helpers for the apps in this monorepo. Framework-agnostic TypeScript, consumed straight from source (no build step) — the package's `exports` point at `src/index.ts`.

## `tryCatch`

Tuple-style error handling, so a fallible boundary reads as a normal early return instead of a nested `try`/`catch`:

```ts
import { tryCatch } from "@resume/utils";

const [document, error] = await tryCatch(rpc.documents.get({ id }));

if (error) notFound();
```

Optional `onSuccess` / `onError` / `onSettled` callbacks are available for the cases where you also want a side effect.
