# Deal Finder Design System

Warm paper / ledger visual language for **Chotot Deal Finder**. Adapted from the BacPQ parchment system for this repo’s stack: **Next.js App Router + Tailwind CSS 4 + shadcn/ui (Base UI)**.

Use this file so any AI agent can build or restyle UI to match without inventing a parallel palette.

**Vibe:** Soft parchment background, forest-green accent, serif display + clean sans body. Dense, tool-like, mobile-friendly operator dashboard. Not a marketing landing page; not dark mode by default; not purple gradients.

**Current CSS status (verify before editing):** `src/app/globals.css` still ships default shadcn oklch neutrals and Verdana. This document is the **intended** design system. When CSS and this doc diverge, prefer aligning CSS to this doc unless a product decision says otherwise.

---

## 1. Foundations

### 1.1 Fonts

Load once (Google Fonts) in `src/app/layout.tsx` or via CSS import in `globals.css`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=IBM+Plex+Sans:wght@400;500;600&display=swap"
  rel="stylesheet"
/>
```

Or CSS:

```css
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=IBM+Plex+Sans:wght@400;500;600&display=swap');
```

| Role | Family | Weight | Use |
|------|--------|--------|-----|
| Display / brand / H1–H2 | `Fraunces`, Georgia, serif | 600–700 | Page title, brand mark, section titles |
| Body / UI | `IBM Plex Sans`, Segoe UI, sans-serif | 400 / 500 / 600 | Everything else |
| Mono / keys / IDs | existing `--font-mono` stack | inherit | API keys, `chotot_id`, raw codes |

**Rules**

- Display headings: `letter-spacing: -0.02em`.
- Body base: `font-size: 14px`, `line-height: 1.3`.
- Money / margins / times: `tabular-nums` (Tailwind: `tabular-nums`).
- `font-synthesis: none`; antialiased (`antialiased` on `<html>` already).

**Tailwind / `@theme` mapping**

```css
--font-sans: 'IBM Plex Sans', 'Segoe UI', sans-serif;
--font-heading: 'Fraunces', Georgia, serif;
```

Use `font-heading` (or `font-[family-name:var(--font-heading)]`) for brand and titles. Do **not** use Inter, Roboto, Arial, or Verdana as primary fonts.

### 1.2 Color tokens

Canonical parchment tokens:

```css
:root {
  --bg: #f3efe6;          /* page parchment */
  --bg-2: #e8e1d2;        /* subtle fills, chips */
  --ink: #1c1914;         /* primary text */
  --muted: #6b6458;       /* secondary text, labels */
  --panel: #fffdf8;       /* cards / panels / dialog surface */
  --line: #d9d0bf;        /* borders, table rules */
  --green: #1a6b4a;       /* brand, positive, primary CTA */
  --green-soft: #e4f2eb;  /* accent / success soft fill */
  --amber: #c45c26;       /* warm secondary accent */
  --red: #a33b2b;         /* negative / danger / loss */
  --shadow: 0 4px 16px rgba(40, 30, 10, 0.06);
}
```

**Map onto shadcn semantic vars in `globals.css` `:root`** (so existing `bg-background`, `text-muted-foreground`, `Button`, `Card` pick up the look):

| shadcn token | Value |
|--------------|-------|
| `--background` | `#f3efe6` (`--bg`) |
| `--foreground` | `#1c1914` (`--ink`) |
| `--card` / `--popover` | `#fffdf8` (`--panel`) |
| `--card-foreground` / `--popover-foreground` | `#1c1914` |
| `--primary` | `#1a6b4a` (`--green`) |
| `--primary-foreground` | `#fffdf8` |
| `--secondary` | `#e8e1d2` (`--bg-2`) |
| `--secondary-foreground` | `#1c1914` |
| `--muted` | `#e8e1d2` |
| `--muted-foreground` | `#6b6458` |
| `--accent` | `#e4f2eb` (`--green-soft`) |
| `--accent-foreground` | `#1a6b4a` |
| `--destructive` | `#a33b2b` (`--red`) |
| `--border` / `--input` | `#d9d0bf` (`--line`) |
| `--ring` | `#1a6b4a` at reduced opacity, or a warm mid tone |
| `--radius` | `0.625rem` (≈10px panels); controls can stay tighter |

Prefer hex or `oklch` equivalents that match the hex above. Do not reintroduce cool gray SaaS neutrals.

**Semantic extras**

| Use | Value |
|-----|-------|
| Error surface | bg `#fff5f2`, border `#e4b4ab` |
| Dialog/modal scrim | `rgba(28, 25, 20, 0.45)` |
| Toast surface | bg `#1c1914`, text `#fffdf8`, label `#9ddeb8` |
| Profit / up / good margin | `--green` `#1a6b4a` |
| Loss / down / danger | `--red` `#a33b2b` |
| Soft success chip | `--green-soft` `#e4f2eb` |
| Page wash (top-left) | `#fff8e8` radial |
| Page wash (top-right) | `#dfeee6` radial |

**Do not introduce:** purple, indigo, neon glow, pure black page backgrounds, cool gray SaaS palettes, glassmorphism.

### 1.3 Page atmosphere

Always keep the dual radial wash over parchment — flat single-color page backgrounds look wrong for this system.

```css
:root {
  color: var(--ink);
  background:
    radial-gradient(1200px 600px at 10% -10%, #fff8e8 0%, transparent 55%),
    radial-gradient(900px 500px at 100% 0%, #dfeee6 0%, transparent 50%),
    var(--bg);
}
```

In Tailwind terms: set this on `html`/`body` (or a root wrapper), not only `bg-background`. If using only utility classes, add a custom class (e.g. `.page-wash`) in `globals.css`.

### 1.4 Spacing scale

Prefer rem fractions used by dense tool UIs:

`0.05` · `0.1` · `0.15` · `0.2` · `0.25` · `0.3` · `0.35` · `0.4` · `0.45` · `0.5` · `0.55` · `0.65` · `0.75` · `0.9` · `1` · `1.25`

| Role | Value | Tailwind-ish |
|------|-------|--------------|
| Default panel padding | `0.45rem 0.55rem` | ~`px-2.5 py-2` or Card `size="sm"` |
| Gap between major blocks | `0.5rem` | `gap-2` |
| Dashboard max width | project uses `max-w-[1800px]` | keep wide for tables; marketing shells may use `min(1100px, 100%)` |

Deal Finder is a **wide operator dashboard** (`container mx-auto max-w-[1800px] p-6` in `dashboard.tsx`). Keep that layout; apply parchment tokens inside it. Do not force BacPQ’s 1100px shell unless building a separate compact view.

### 1.5 Radius & elevation

| Token | Value | Use |
|-------|-------|-----|
| Control radius | `6px` | inputs, selects |
| Card / panel | `10px` (`rounded-[10px]` or `--radius`) | `Card`, panels |
| Dialog | `12px` | `DialogContent` |
| Pill button (optional) | `999px` | only if restyling buttons to BacPQ pills; current shadcn uses `rounded-lg` — prefer consistent radius over mixing |
| Soft shadow | `0 4px 16px rgba(40, 30, 10, 0.06)` | cards / elevated panels |

**This project:** shadcn `Button` is `rounded-lg`; `Card` is `rounded-xl` + `ring-1 ring-foreground/10`. When applying this system:

- Prefer `border border-border` + soft warm shadow over heavy multi-layer shadows.
- Prefer hairline `--line` borders over strong `ring-foreground/10` if restyling Cards to parchment panels.

### 1.6 Borders

- Default: `1px solid` → `border-border` (mapped to `--line`).
- Soft dividers inside panels: dashed `border-border` (summary strips, section splits).
- Section separators in settings/dialogs: solid `border-border`.

---

## 2. Typography styles

| Element / pattern | Size | Color | Notes |
|-------------------|------|-------|-------|
| Page `h1` / brand | ~`1.15rem`–`1.75rem` | ink or `--green` | Fraunces; current scrape header uses `text-3xl font-bold` — prefer Fraunces + green mark |
| Section `h2` / `CardTitle` | `0.95rem`–`1rem` | ink | Fraunces or medium sans |
| Eyebrow | `0.65rem` | `--green` | uppercase, `tracking-wider` |
| Label / table head | `0.65rem`–`0.75rem` | muted | uppercase optional for dense tables |
| Body / helper | `0.75rem`–`0.875rem` | muted | `text-muted-foreground` |
| Button | `0.75rem`–`0.875rem` | ink / white | `text-sm` |
| Money cells | inherit + `tabular-nums` | ink / green / red | always tabular |
| Mono keys | `text-sm font-mono` | ink | truncate long secrets |

**Semantic text**

- Profit / up → `text` of `--green` (e.g. `text-primary` after remap, or arbitrary `text-[#1a6b4a]`)
- Loss / down / destructive → `--red` / `text-destructive`
- Links in muted lists → green

---

## 3. Layout patterns (Deal Finder)

### 3.1 App shell

```
RootLayout
├── body (min-h-full flex flex-col) + page wash background
├── main dashboard
│   └── container max-w-[1800px] p-6
│       ├── ScrapeHeader (title + actions)
│       └── Tabs / panels (Products, Trash, API Keys, …)
└── footer (centered muted)
```

Evidence: `src/app/layout.tsx`, `src/components/dashboard.tsx`, `src/components/dashboard/scrape-header.tsx`.

Rules:

- `min-w-0` / `max-w-full` on flex/grid children to avoid horizontal scroll.
- Tables wrap in a bordered scroll container (`rounded-md border` / `overflow-x-auto`).
- Mobile: prefer `ProductCardView` carousel over crushing wide tables.

### 3.2 Header / brand

```
ScrapeHeader
├── brand block
│   ├── h1 product name (Fraunces, green preferred)
│   └── job status line (muted sm)
└── actions (settings dialog, scrape controls)
```

Brand name is a hero-level signal in the chrome — keep it distinct (Fraunces + green), not a generic navy SaaS wordmark.

### 3.3 Panel / Card

Use shadcn `Card` as the panel surface:

```tsx
<Card className="border-border bg-card shadow-[var(--shadow)]">
  <CardHeader className="pb-3">
    <CardTitle>…</CardTitle>
    <CardDescription>…</CardDescription>
  </CardHeader>
  <CardContent>…</CardContent>
</Card>
```

Target look: cream panel (`#fffdf8`), `1px` `--line` border, ~10px radius, soft warm shadow.

### 3.4 Metric / deal highlights

Nested metric chips use `--bg` or `--green-soft`, not a second heavy card chrome:

```tsx
<div className="rounded-lg bg-[var(--bg)] p-3">…</div>
<div className="rounded-lg bg-[var(--green-soft)] p-3">…</div>
```

Profit margin badges: green soft fill + green text when good; red/destructive when bad.

### 3.5 Two-column work areas

```css
display: grid;
grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
gap: 0.5rem;
/* ≤860px → single column */
```

Tailwind: `grid gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]` (collapse earlier if needed).

---

## 4. Components (map to shadcn)

Primitives live in `src/components/ui/*`. Prefer extending variants over inventing parallel CSS classes.

### 4.1 Buttons (`Button`)

Current variants: `default` | `outline` | `secondary` | `ghost` | `destructive` | `link`.

| Intent | Use |
|--------|-----|
| Primary CTA | `variant="default"` → must resolve to forest green + light text after token remap |
| Secondary | `outline` or `secondary` (parchment / white fill, `--line` border) |
| Quiet | `ghost` |
| Danger | `destructive` (soft red surface + `--red` text) |

Motion: light lift on hover is allowed (`translateY(-1px)`); keep transitions ~`0.15s`. No bounce, glow pulse, or large scale.

### 4.2 Inputs / Select

Shared look: white/cream fill, `--line` border, ~6px radius, ink text.

- Labels stack **above** controls (`space-y-1.5`).
- Invalid: destructive border / ring (existing `aria-invalid` styles).
- Dense finance forms: prefer `h-8` / `text-sm` controls.

### 4.3 Table

- Wrap: `rounded-md border` + scroll.
- Headers: muted, compact; optional uppercase micro-type.
- Money columns: `text-right tabular-nums font-mono` or `tabular-nums`.
- Row actions: compact `Button` ghost/destructive.

### 4.4 Dialog

Use `Dialog` / `DialogContent`. Scrim should feel warm (`rgba(28, 25, 20, 0.45)`), not cold black. Surface = panel cream. Radius ~12px. Settings sections separated by `border-t border-border`.

### 4.5 Badge

Profit / status chips:

- Good deal → green soft bg + green text
- Bad / loss → destructive soft
- Neutral → secondary / muted

### 4.6 Tabs

Keep existing Tabs; active state should read as ink or green, not purple/indigo.

### 4.7 Toast / banners (if added)

- Toast: dark ink surface, light text, soft green micro-label (`#9ddeb8`).
- Error banner: `#fff5f2` / `#e4b4ab`.

### 4.8 Footer

Centered, muted, `text-sm` — already in `layout.tsx`.

---

## 5. Motion

Keep motion subtle and purposeful.

| Interaction | Spec |
|-------------|------|
| Button hover | slight lift or bg fade `0.15s ease` |
| Toast enter | fade + rise ~8px, `0.25s ease` |
| Dialog | existing shadcn animation OK if not flashy |

Do not add bounce, large scale, glow pulses, or parallax.

---

## 6. Responsive breakpoints

| Breakpoint | Behavior |
|------------|----------|
| `≤860px` / `sm`–`md` | Stack header actions; collapse multi-column grids; prefer card carousel for products |
| `≤640px` | Tighter padding; hide non-essential chrome before shrinking money unreadably |
| Wide desktop | Keep `max-w-[1800px]` for tables |

Always design mobile for **dense commerce UI**: preserve tabular numbers; prefer hiding secondary chrome over crushing primary metrics.

---

## 7. Domain color conventions (Deal Finder)

| Concept | Color |
|---------|-------|
| Brand / primary actions | `--green` `#1a6b4a` |
| Good margin / profit up | `--green` |
| Soft highlight metric | `--green-soft` |
| Loss / bad margin / delete | `--red` `#a33b2b` |
| Warm secondary callout | `--amber` `#c45c26` |
| API key / mono data | ink + mono, no special hue |

Charts (if added later): buy/up green; sell/secondary amber-brown or teal `#0d9488`; grid `rgba(0,0,0,0.05)`; tooltip panel cream.

---

## 8. CSS starter (apply in `src/app/globals.css`)

Copy/adapt into `:root` + `@theme` when implementing the look. Keep Tailwind imports and shadcn theme wiring.

```css
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=IBM+Plex+Sans:wght@400;500;600&display=swap');

:root {
  /* BacPQ parchment tokens */
  --bg: #f3efe6;
  --bg-2: #e8e1d2;
  --ink: #1c1914;
  --muted-ink: #6b6458;
  --panel: #fffdf8;
  --line: #d9d0bf;
  --green: #1a6b4a;
  --green-soft: #e4f2eb;
  --amber: #c45c26;
  --red: #a33b2b;
  --shadow: 0 4px 16px rgba(40, 30, 10, 0.06);

  /* shadcn semantic bridge */
  --background: #f3efe6;
  --foreground: #1c1914;
  --card: #fffdf8;
  --card-foreground: #1c1914;
  --popover: #fffdf8;
  --popover-foreground: #1c1914;
  --primary: #1a6b4a;
  --primary-foreground: #fffdf8;
  --secondary: #e8e1d2;
  --secondary-foreground: #1c1914;
  --muted: #e8e1d2;
  --muted-foreground: #6b6458;
  --accent: #e4f2eb;
  --accent-foreground: #1a6b4a;
  --destructive: #a33b2b;
  --border: #d9d0bf;
  --input: #d9d0bf;
  --ring: #1a6b4a;
  --radius: 0.625rem;
}

@theme inline {
  --font-sans: 'IBM Plex Sans', 'Segoe UI', sans-serif;
  --font-heading: 'Fraunces', Georgia, serif;
  /* keep existing --color-* → var(--*) mappings */
}

@layer base {
  html {
    font-family: var(--font-sans);
    font-size: 14px;
    line-height: 1.3;
    font-synthesis: none;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
  }

  body {
    color: var(--foreground);
    background:
      radial-gradient(1200px 600px at 10% -10%, #fff8e8 0%, transparent 55%),
      radial-gradient(900px 500px at 100% 0%, #dfeee6 0%, transparent 50%),
      var(--background);
  }

  h1, h2, .font-heading {
    font-family: var(--font-heading);
    font-weight: 600;
    letter-spacing: -0.02em;
  }
}
```

Optional dark theme: if kept, remap `.dark` to a warm charcoal parchment variant — never cool purple-gray. Prefer light parchment as the default product look.

---

## 9. Agent implementation checklist

When building or restyling Deal Finder UI:

1. **Lock tokens first** — parchment colors + Fraunces / IBM Plex Sans; do not invent a parallel palette.
2. **Bridge shadcn** — update `:root` semantic vars so `bg-background`, `bg-primary`, `text-muted-foreground`, `border-border` automatically match.
3. **Typography pairing** — Fraunces for brand/titles only; IBM Plex Sans everywhere else; mono for keys/IDs.
4. **Surfaces** — content in Card/panel cream; nested metrics use `--bg` / `--green-soft`, not extra chrome.
5. **Controls** — primary = forest green; borders = `--line`; destructive = warm red.
6. **Density** — 14px base, tight gaps; money with `tabular-nums`.
7. **Layout** — keep wide dashboard shell; stack on small screens; card view for mobile products.
8. **Feedback** — green = good/profit; red = bad/danger; error banners use blush surface.
9. **Motion** — only light hover / toast / dialog motion.
10. **Avoid** — dark-first themes, purple/indigo, glassmorphism, heavy multi-layer shadows, Inter/Roboto/Arial as primary, flat cool-gray SaaS backgrounds.

### Prefer existing primitives

| Need | Use |
|------|-----|
| Panel | `Card`, `CardHeader`, `CardTitle`, `CardContent` |
| Button | `Button` + variants |
| Field | `Input`, `Label`, `Select` |
| Overlay | `Dialog` |
| Data grid | `Table` + bordered scroll wrapper |
| Status chip | `Badge` |
| Class merge | `cn()` from `@/lib/utils` |

### Class / utility conventions

- Prefer Tailwind utilities + shadcn tokens over one-off CSS files.
- Domain-specific layout can stay in component `className`s.
- If adding custom CSS, put tokens and page wash in `globals.css` only.

---

## 10. Source of truth

| File | Contains |
|------|----------|
| `DESIGN_SYSTEM.md` (this file) | Intended visual language + agent rules |
| `src/app/globals.css` | Live CSS tokens, Tailwind `@theme`, base layers |
| `src/components/ui/*` | shadcn primitives (button, card, dialog, table, …) |
| `src/components/dashboard.tsx` | Shell width / padding |
| `src/components/dashboard/*` | Panel composition patterns |
| `src/components/product-card-view.tsx` | Mobile product card UI |

If live CSS still uses default shadcn neutrals, treat this document as the target and update `globals.css` (and fonts in layout) to match before large UI work.

**External reference:** attached BacPQ design system (`yello-brown-color_-DESIGN-SYSTEM.md`) — same vibe; this file remaps it onto Deal Finder’s Tailwind/shadcn architecture.
