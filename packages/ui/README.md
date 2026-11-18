# 🎨 `@resume/ui`

The shared design system: **one** Tailwind theme and **one** set of [shadcn/ui](https://ui.shadcn.com) primitives, so the builder and the portfolio look like two rooms in the same house rather than two different products.

Consumed straight from source. Each component is its own entry point:

```tsx
import { Button } from "@resume/ui/button";
import { ThemeToggle } from "@resume/ui/theme-toggle";
```

## The theme

[`src/theme.css`](src/theme.css) owns everything visual: the Tailwind import, the light and dark token blocks, the `@theme inline` mapping and the base layer. An app's own `globals.css` imports it and adds nothing but its `@source` paths:

```css
@import "@resume/ui/theme.css";

@source "../";
```

> Tailwind skips `node_modules` when it scans for class names, so `theme.css` lists `@source "./components"` itself. Without that line every utility used *inside* this package would be missing from both apps' stylesheets.

To restyle both apps at once, change a token here. Don't redefine tokens in an app.

## The components

The usual shadcn "new-york" primitives — `button`, `card`, `dialog`, `dropdown-menu`, `input`, `label`, `select`, `separator`, `skeleton`, `sonner`, `switch`, `tabs`, `textarea`, `tooltip`, `badge` — plus `theme-toggle`, which is the light/dark switch both apps put in their header.

Adding one with the shadcn CLI: run it from `apps/builder` (its [`components.json`](../../apps/builder/components.json) points `ui` at this package and `css` at `theme.css`), then fix the generated import of `cn` to come from `@resume/utils` and any sibling component to be relative (`./button`).

## Peer dependencies

`react`, `react-dom`, `tailwindcss` and `next-themes` come from the consuming app, so there is only ever one copy of each.
