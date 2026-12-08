# Visual direction & tokens

## Direction

FormBriefly should feel like a **calm professional tool for service businesses** — clear, trustworthy, lightly warm, never “generic AI product.”

| Do | Don’t |
|---|---|
| Cool paper surfaces with a soft sky wash | Flat pure white or pure black shells |
| Sky accent rooted in the existing mark (`#0284c7`) | Purple / indigo “AI” gradients |
| Quiet ink typography, generous whitespace | Dense dashboard chrome, pill clusters, stat strips |
| One primary action per view | Competing CTAs |
| Subtle motion on generate / publish / submit | Glow effects, bouncing badges |

**Brand test:** Auth and the empty dashboard should still read as FormBriefly if the nav wordmark were removed — the product name and tagline are the hero signal on entry surfaces.

## Surfaces

Two surface modes:

1. **App (owner):** Soft paper background, compact top bar, content max-width ~720–960px for creation flows, ~1080px for dashboard lists.
2. **Client (public form):** Cleaner, more spacious, no owner chrome. Feels like a branded document the freelancer sent — not a SaaS admin screen.

## Color tokens

Map these to CSS variables and Tailwind theme keys. Light mode is MVP default; do **not** ship a forced dark theme in v1 (respect `prefers-color-scheme` only if it stays calm and does not invert the client form into neon contrast).

```css
:root {
  /* Brand */
  --fb-sky-500: #0284c7;   /* primary actions, links, focus */
  --fb-sky-600: #0369a1;   /* hover / pressed primary */
  --fb-sky-100: #e0f2fe;   /* soft selected / highlight wash */
  --fb-sky-50:  #f0f9ff;   /* subtle tinted panels */

  /* Neutrals — cool ink on paper */
  --fb-ink-950: #0b1220;   /* primary text */
  --fb-ink-700: #334155;   /* secondary text */
  --fb-ink-500: #64748b;   /* tertiary / placeholders */
  --fb-ink-300: #cbd5e1;   /* borders, dividers */
  --fb-ink-200: #e2e8f0;   /* input borders default */
  --fb-paper:   #f5f7fa;   /* app background */
  --fb-surface: #ffffff;   /* elevated panels / inputs */

  /* Atmosphere (background wash, not content color) */
  --fb-wash-a: #e8eef5;
  --fb-wash-b: #f7fafc;

  /* Feedback */
  --fb-success: #0f766e;   /* teal, not neon green */
  --fb-success-bg: #ecfdf8;
  --fb-warning: #b45309;
  --fb-warning-bg: #fffbeb;
  --fb-danger: #b91c1c;
  --fb-danger-bg: #fef2f2;
  --fb-focus-ring: color-mix(in srgb, var(--fb-sky-500) 45%, transparent);
}
```

**Accent usage:** Primary buttons, focused inputs, active step indicators, “Copy link”, and selected choice states. Never fill large backgrounds with solid sky.

**Existing mark:** Keep `assets/icon.svg` sky (`#0284c7`) + white “FB”. No purple recolor.

## Typography

Avoid Inter / Roboto / Arial / system-ui as the designed stack.

| Role | Font | Weight | Notes |
|---|---|---|---|
| Brand / display | **Plus Jakarta Sans** | 700 | Product name on auth & empty states; tracking `-0.02em` |
| UI / body | **Plus Jakarta Sans** | 400–600 | All app chrome, forms, buttons |
| Mono (export / tokens) | **IBM Plex Mono** | 400–500 | Share URLs, JSON preview, small meta |

Suggested scale (rem @ 16px root):

| Token | Size | Line | Use |
|---|---|---|---|
| `display` | 2rem / 2.5rem | 1.15 | Auth brand, empty-state hero |
| `h1` | 1.5rem | 1.25 | Screen titles |
| `h2` | 1.25rem | 1.3 | Section titles in editor / client form |
| `body` | 1rem | 1.55 | Default |
| `body-sm` | 0.875rem | 1.45 | Helper, meta, table secondary |
| `label` | 0.875rem | 1.35 | Field labels (medium weight) |
| `caption` | 0.75rem | 1.4 | Timestamps, status chips |

Client form question labels use `h2`-adjacent weight (600) at ~1.05–1.125rem so mobile stays readable without shouting.

## Spacing & layout

Base unit **4px**. Prefer these steps: 4, 8, 12, 16, 24, 32, 48, 64.

| Token | Value | Use |
|---|---|---|
| `space-section` | 48–64px | Between major blocks |
| `space-stack` | 16–24px | Between fields |
| `space-inline` | 8–12px | Icon + label gaps |
| `radius-sm` | 6px | Inputs, chips |
| `radius-md` | 10px | Buttons, panels |
| `radius-lg` | 16px | Auth card / share panel only when it aids focus — not decorative cards everywhere |

**Content widths**

- Auth forms: 400px
- Prompt / generate: 640–720px
- Editor: split or stacked; editor column ~560–640px, preview ~400px
- Dashboard list: 960–1080px
- Client form: 560px content column, full-bleed wash background
- Response detail: 720px

**App shell**

- Top bar height 56px
- Left: wordmark (icon 28px + “FormBriefly”)
- Right: user menu (email truncated)
- No sidebar in MVP — keep the loop linear

## Elevation & borders

Prefer **border + soft wash** over heavy shadows.

- Panels: `1px solid var(--fb-ink-200)`, background `var(--fb-surface)`
- Optional shadow only on floating menus / dialogs: `0 8px 24px rgba(15, 23, 42, 0.08)`
- No multi-layer neon shadows

## Motion (ship 2–3 intentional ones)

1. **Generate progress:** Prompt area gently pulses a sky wash (opacity 0 → 0.5 → 0) while streaming/waiting; disable the prompt textarea; show “Generating questions…” with elapsed feel, not a spinner-only void.
2. **Publish success:** Share panel fades/slides in under the publish button; link field briefly highlights.
3. **Client submit:** Primary button → compact progress → confirmation view cross-fades (do not navigate away until save succeeds).

Duration target: 180–280ms ease-out. Respect `prefers-reduced-motion: reduce` (swap to opacity-only or instant).

## Component defaults (shadcn mapping)

When wiring shadcn/ui:

- Primary button = sky-500 fill, white text, medium weight
- Secondary = white / paper + ink border
- Destructive = danger text or outline, confirm in dialog
- Input height 40–44px (44px on client form for touch)
- Focus ring 2px sky using `--fb-focus-ring`
- Status: Draft (ink), Live (success), Disabled (warning/ink)

## Iconography

Simple line icons (lucide or equivalent), 16–20px, stroke 1.75. No emoji in product UI.

## Accessibility baseline

- Contrast: body text ≥ 4.5:1 on paper/surface
- Visible focus on all interactive controls
- Form errors tied with `aria-describedby`
- Client form usable at 320px width; no horizontal scroll for standard fields
- Touch targets ≥ 44px on public form

## Tailwind starter map

```ts
// theme extension sketch — Engineering owns final wiring
colors: {
  sky: { 50: '#f0f9ff', 100: '#e0f2fe', 500: '#0284c7', 600: '#0369a1' },
  ink: { 200: '#e2e8f0', 300: '#cbd5e1', 500: '#64748b', 700: '#334155', 950: '#0b1220' },
  paper: '#f5f7fa',
  surface: '#ffffff',
}
```
