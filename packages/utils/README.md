# 🧰 `@resume/utils`

Shared helpers for the apps in this monorepo. Framework-agnostic TypeScript, consumed straight from source (no build step) — the package's `exports` point at `src/index.ts`.

| | |
| --- | --- |
| `tryCatch` | Tuple-style error handling. |
| `cn` | `clsx` + `tailwind-merge`, so a later utility wins over an earlier one. |
| `formatMonth` / `formatRange` | `"2021-03"` → `"Mar 2021"`, and `"Mar 2021 – Present"`. |
| `slugify` | Filenames and anchors. |
| `move` | Returns a copy of an array with one entry relocated — list reordering. |
| `newId` | `crypto.randomUUID()`, for rows the user can reorder. |

## `tryCatch`

Tuple-style error handling, so a fallible boundary reads as a normal early return instead of a nested `try`/`catch`:

```ts
import { tryCatch } from "@resume/utils";

const [document, error] = await tryCatch(rpc.documents.get({ id }));

if (error) notFound();
```

Optional `onSuccess` / `onError` / `onSettled` callbacks are available for the cases where you also want a side effect.

## `cn`

```tsx
import { cn } from "@resume/utils";

<div className={cn("rounded-xl border p-4", isActive && "border-foreground")} />
```

Used by every component in [`@resume/ui`](../ui), which is why `clsx` and `tailwind-merge` live here rather than in an app.

## Dates

`formatMonth` and `formatRange` turn the `"YYYY-MM"` strings a CV stores into the text that appears on screen *and* in the PDF — the same helper on both sides, so a date never reads differently in the two places:

```ts
formatRange("2022-08", "", true);
// "Aug 2022 – Present"

formatRange("2022-08", "", true, { locale: "nb-NO", present: "Nå" });
// "aug. 2022 – Nå"
```

Anything that doesn't parse is passed through exactly as typed, so a half-finished entry never renders as `Invalid Date`.
