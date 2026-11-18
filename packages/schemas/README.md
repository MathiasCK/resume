# 🧬 `@resume/schemas`

The shape of a CV and a cover letter. Every app in the monorepo reads and writes documents through these schemas, so "what is a resume" is defined once.

Consumed straight from source — the package's `exports` point at `src/index.ts`, no build step.

## What's in it

| | |
| --- | --- |
| `resumeContentSchema` / `coverLetterContentSchema` | The two document bodies, as [zod](https://zod.dev) schemas. Every field has a default, so parsing `{}` gives you a complete, empty document. |
| `ResumeContent`, `Experience`, `Education`, … | The inferred types. Never hand-write these. |
| `parseContent(kind, content)` | Parses stored JSON against the schema for its `kind`, filling in anything missing. |
| `empty*()` factories | `emptyResume()`, `emptyExperience()`, … for new rows in the editor. |
| `ACCENTS` / `accentOf(id)` | The muted accent palette the PDF templates print with. |
| `RESUME_SECTIONS`, `SECTION_LABELS` | Section ordering, and the English headings they render as. |
| `sectionLabels(locale)` | The same headings in the language being printed — English or Norwegian. |
| `RESUME_TEXT[locale]` | The handful of words a template writes itself: `present` ("Present" / "Nå"), `referencesOnRequest`, and the `dateLocale` its months should be formatted in. |

## Why a schema package

The builder stores a document body as a single JSONB blob and validates it on the way in and out. Keeping the schema here means:

- the builder can add a field to a template without a migration,
- the portfolio can render the same content — on screen and as a PDF — without re-describing it,
- and a change to the shape breaks the type-check in every app that would have been wrong.

```ts
import { resumeContentSchema, type ResumeContent } from "@resume/schemas";

const resume: ResumeContent = resumeContentSchema.parse(row.content);
```

## Two languages

A document's *content* is written in whatever language it was written in — this package doesn't translate it. What it does own is the chrome around that content: the section headings, the word for "present", and the sentence that stands in for a reference list.

```ts
sectionLabels("no").experience;        // "Erfaring"
RESUME_TEXT.no.referencesOnRequest;    // "Referanser oppgis på forespørsel."
```

That is why [`@resume/pdf`](../pdf)'s templates take a `locale` prop, and why the portfolio keeps one `ResumeContent` per language. The locale union itself comes from [`@resume/i18n`](../i18n) — a type-only dependency, so nothing drags next-intl into a PDF render.
