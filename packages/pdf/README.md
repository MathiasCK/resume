# 🖨️ `@resume/pdf`

The printed templates. [`@react-pdf/renderer`](https://react-pdf.org) documents for a CV and a cover letter, plus the font registration they share.

There is **one** template per document kind — deliberately. The builder's on-screen preview and the portfolio's download button render the same component, so a downloaded file is never a stale export of something that looked different.

## What's in it

| | |
| --- | --- |
| `<ResumeDocument content={…} locale={…} />` | The CV. Lays out in the order `content.sectionOrder` asks for and colours headings with the document's accent. `locale` (default `"en"`) drives the section headings, the month names and the references line — the content itself is whatever language it was written in. |
| `<CoverLetterDocument content={…} />` | The cover letter. |
| `registerFonts()` | Registers Inter once and disables hyphenation. Called by the templates themselves. |
| `PAGE_WIDTH` / `PAGE_HEIGHT` | A4 at 72dpi — the unit react-pdf lays out in. |

## Fonts

The templates read Inter from the **consuming app's** `public/fonts` directory (in a browser, from `/fonts`). An app that renders a document must ship those four files:

```
apps/<app>/public/fonts/Inter-{400,500,600,700}.ttf
```

Without them react-pdf silently falls back to Helvetica mid-document, which is why they are vendored rather than fetched from a CDN.

## Rendering on a server

```tsx
import { renderToBuffer } from "@react-pdf/renderer";
import { ResumeDocument } from "@resume/pdf";

const pdf = await renderToBuffer(
	<ResumeDocument content={resume} locale="no" />,
);
```

In the browser, the same component goes through `usePDF` — see the builder's preview panel.
