# NeuroFocus Trainer — Design Reference

## App Overview

**NeuroFocus Trainer** — dark cognitive training app. Users train focus, reaction, math, memory through games.

**Stack:** Next.js App Router · TypeScript · CSS Modules · Tailwind (global only, not utility classes in components)

---

## Color Tokens (globals.css)

All colors live in `:root` as CSS variables. Never hardcode hex in components — use these.

| Token | Value | Use |
|---|---|---|
| `--bg-deep` | `#0a0a0f` | Page background |
| `--bg-panel` | `rgba(22, 22, 32, 0.72)` | Panels with blur |
| `--bg-card` | gradient `rgba(36,36,52,0.92)` → `rgba(18,18,28,0.88)` | Cards, hero sections |
| `--border-glass` | `rgba(255,255,255,0.08)` | Default card/border |
| `--border-glow` | `rgba(168,144,254,0.35)` | Active/hovered borders |
| `--text` | `#f4f2ff` | Primary text |
| `--text-muted` | `#8b879c` | Labels, meta, secondary |
| `--accent` | `#a890fe` | Primary purple accent |
| `--accent-soft` | `rgba(168,144,254,0.15)` | Accent bg tint |
| `--accent-teal` | `#5ee7df` | Math/sequence games |
| `--accent-pink` | `#ff7eb3` | Visual tracking |
| `--accent-gold` | `#f5d978` | Reaction grid |
| `--accent-orange` | `#ff9b6b` | Boxing games |
| `--accent-mint` | `#7cf5c4` | Memory span |
| `--radius-lg` | `22px` | Cards, hero, chart cards |
| `--radius-md` | `16px` | Stat cards, inner cards |
| `--radius-pill` | `999px` | Buttons, nav items, pills |
| `--shadow-glow` | `0 0 40px rgba(168,144,254,0.12)` | Card ambient glow |
| `--font-sans` | Geist Sans + system-ui | Body, labels, UI |
| `--font-serif` | Playfair Display + Georgia | Page headings (h1 greeting) |

---

## Typography Scale

| Element | Size | Weight | Notes |
|---|---|---|---|
| Page greeting (h1) | `clamp(1.75rem, 4vw, 2.35rem)` | 600 | Serif font |
| Section heading (h2) | `1rem` | 600 | Sans |
| Card title | `~1.05rem` | 600 | Sans |
| Kicker label | `0.75rem` | 400 | Uppercase, `letter-spacing: 0.14em`, muted |
| Body / lead | `0.95rem` | 400 | `line-height: 1.55`, muted |
| Meta / label | `0.75–0.78rem` | 400 | Muted |
| Pill badge | `0.72rem` | 400 | Muted, pill border |
| Stat value | `1.65rem` | 700 | `letter-spacing: 0.02em` |
| Brand title | `1.05rem` | 700 | `letter-spacing: 0.02em` |

---

## Layout

### Shell (AppShell.tsx)

```
[sidebar 260px] | [main content scrollable]
```

- **Sidebar** — `backdrop-filter: blur(18px)`, `background: rgba(8,8,14,0.65)`, border-right glass
- **Main wrap** — `overflow-y: auto`, padding `1.5rem clamp(1rem,3vw,2.25rem) 5.5rem`
- **Max content width** — `1280px`, centered
- **Background** — two radial gradients (purple top-left, teal top-right) over `--bg-deep`

**Mobile (`≤900px`):**
- Sidebar hidden
- Bottom fixed nav appears (`backdrop-filter: blur(16px)`)
- Main padding-bottom `6rem` to clear nav

### Page Content Pattern

Every page: `display:flex; flex-direction:column; gap:1.5rem`

---

## Component Patterns

### Card

```css
border-radius: var(--radius-lg);      /* 22px */
background: var(--bg-card);           /* dark gradient */
border: 1px solid var(--border-glass);
box-shadow: var(--shadow-glow);
padding: clamp(1.25rem, 3vw, 2rem);
```

### Stat Card

```css
border-radius: var(--radius-md);      /* 16px */
background: linear-gradient(160deg, rgba(32,32,48,0.95), rgba(14,14,22,0.92));
border: 1px solid var(--border-glass);
/* Pseudo glow: radial-gradient purple at top-right, pointer-events:none */
```

### Primary Button (CTA)

```css
background: linear-gradient(120deg, #a890fe, #7c5fd9);
border-radius: var(--radius-pill);
color: #fff; font-weight: 600;
box-shadow: 0 8px 28px rgba(168,144,254,0.35);
transition: transform 0.2s ease, box-shadow 0.2s ease;
/* hover: translateY(-1px), stronger shadow */
```

### Ghost Button / Pill Label

```css
border: 1px solid var(--border-glass);
background: rgba(255,255,255,0.03);
border-radius: var(--radius-pill);
color: var(--text-muted);
/* hover: color → --text, border opacity up */
```

### Nav Item Active

```css
background: linear-gradient(90deg, rgba(168,144,254,0.35), rgba(168,144,254,0.12));
color: #fff;
box-shadow: 0 0 24px rgba(168,144,254,0.18);
border-radius: var(--radius-pill);
```

### Session Row (list item)

```css
background: rgba(255,255,255,0.03);
border: 1px solid rgba(255,255,255,0.05);
border-radius: var(--radius-md);
padding: 0.85rem 0.95rem;
```

### Avatar (initials fallback)

```css
background: linear-gradient(135deg, #a890fe, #5ee7df);
color: #0a0a0f;  /* dark text on gradient */
border-radius: 50%; width:40px; height:40px;
```

---

## Icons

Geometric unicode — no icon library needed.

| Symbol | Use |
|---|---|
| `◆` | Dashboard nav |
| `◎` | Train nav, session icon, card glyph |
| `▣` | Analytics nav |
| `○` | Profile nav |
| `◇` | Admin nav, stat icon |
| `↗` | Card corner arrow |
| `→` | CTA arrow |

---

## Navigation Structure

```
/ ..................... Dashboard
/train ................ Games list
/train/color-pattern .. Color Pattern Moving
/train/organization ... Number Sequence
/train/math ........... Math hub
/train/math/quick ..... Quick Math
/train/math/training .. Math Training
/train/boxing ......... Arena Boxing
/train/boxing-combo ... Boxing Combo Arena
/analytics ............ Analytics
/profile .............. Profile
/admin ................ Admin
/login ................ Auth
/signup ............... Auth
```

---

## Game Card Pattern (Train Page)

Each game card:
- `accent` color per game (use from token list above)
- Top row: colored `◎` glyph + `↗` arrow
- Title + description + meta line ("Play now" or "No sessions yet")
- Disabled state: pointer-events none, opacity reduced
- Active: `<Link>`, Disabled: `<div>`

Game → Accent mapping:
- Color Pattern Moving → `--accent` (purple)
- Number Sequence → `--accent-teal`
- Mathematics → `--accent-teal`
- Arena Boxing → `--accent-orange`
- Boxing Combo → `--accent-orange`
- Reaction Grid → `--accent-gold`
- Visual Tracking → `--accent-pink`
- Memory Span → `--accent-mint`
- Cognitive Switch → `--accent-orange`

---

## CSS Conventions

- **CSS Modules only** — one `.module.css` per component
- No Tailwind utility classes inside components (Tailwind imported globally for resets only)
- Responsive via `@media (max-width: 900px)` or `960px` as needed
- `clamp()` for fluid sizing on padding/font-size
- Glassmorphism: `backdrop-filter: blur(Npx)` + semi-transparent bg + glass border
- Radial gradient ambient effects via `::before` pseudo (pointer-events: none, overflow: hidden on parent)
- Transitions: `0.2s ease` standard
- `place-items: center` + `display: grid` for centering icon containers

---

## Glassmorphism Recipe

```css
background: rgba(8, 8, 14, 0.65);        /* dark tinted */
backdrop-filter: blur(18px);
-webkit-backdrop-filter: blur(18px);
border: 1px solid rgba(255, 255, 255, 0.08);
```

Heavier blur (18px) for sidebar. Lighter (16px) for mobile nav.

---

## Page Skeleton (copy this for new pages)

```tsx
import styles from "./page.module.css";

export default function MyPage() {
  return (
    <div className={styles.page}>
      <p className={styles.kicker}>Section Name</p>
      <h1 className={styles.title}>Page Title</h1>
      <p className={styles.sub}>Brief description text.</p>
      {/* content */}
    </div>
  );
}
```

```css
/* page.module.css */
.page { display: flex; flex-direction: column; gap: 1.5rem; }
.kicker { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.14em; color: var(--text-muted); }
.title { font-family: var(--font-serif); font-size: clamp(1.75rem, 4vw, 2.35rem); font-weight: 600; }
.sub { color: var(--text-muted); font-size: 0.95rem; line-height: 1.55; max-width: 42ch; }
```

---

## Do / Don't

| Do | Don't |
|---|---|
| Use CSS variable tokens | Hardcode hex values |
| CSS Modules per component | Global class names |
| `clamp()` for fluid values | Fixed px on heading sizes |
| `var(--radius-lg/md/pill)` | Arbitrary border-radius |
| Unicode glyphs for icons | Import icon libraries |
| Glass border `rgba(255,255,255,0.08)` | `border: 1px solid #333` |
| `transition: 0.2s ease` | No transitions on interactive elements |
| Dark semi-transparent backgrounds | White or light backgrounds |
