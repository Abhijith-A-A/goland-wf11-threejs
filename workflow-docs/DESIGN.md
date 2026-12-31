# GO.Land — Design System & Procedural 3D Art Direction (`DESIGN.md`)

**Workflow:** #11 — Pure-Code Procedural 3D & Shaders (Three.js r188 / R3F 9.8 / drei 10.7 / Postprocessing 3.2 / Custom GLSL)  
**Brand:** `GO.Land` (always Latin letters in both Hebrew RTL and English LTR)  
**Tagline:** `Where Golanis Get Together` / `איפה הגולנים נפגשים`  
**Location:** Delek Mall, Katzrin, Golan Heights, Israel  
**Primary Viewport:** `390×844` mobile-first (secondary `1440×900` desktop)

---

## 1. Visual World & Feeling
Warm Golan mountain lodge on a winter evening — reclaimed cedar beams, dark basalt stone, golden tungsten chandelier light, sage-olive sprigs, wood-grain warmth, crisp parchment cards with subtle brushstroke edges, and rounded/vignetted photo frames echoing the GO.Land circular crest.

**Strict Restraint:**
- VR & Laser Tag neon (`#5aa9ff` / `#8f6bff` / `#38d39f` / `#e84855`) appears **strictly as framed accents** inside warm timber/stone enclosures and shader Fresnel rims — never a dark nightclub or casino-arcade page wash.
- **No** cold white minimal SaaS aesthetic, **no** purple-pink AI gradients, **no** eyebrow pill spam, **no** cartoon clutter, **no** beach/tropical imagery, **no** playable mini-games.
- **No** uploaded venue photo used as a full-page background — all 6 real photos and generated stills live inside framed, rounded, vignetted lodge frames with tactile shadows and depth parallax.

## 2. Color Palette & Semantic Tokens

| Role | Hex | Usage |
| --- | --- | --- |
| `--lodge-basalt-deep` | `#16110d` | Deep canvas horizon & evening lodge void behind 3D stage |
| `--lodge-basalt` | `#1f1813` | Elevated dark lodge surfaces, header glass, footer basalt |
| `--lodge-walnut` | `#2b2119` | Secondary dark timber containers & vignette frames |
| `--lodge-parchment` | `#f5efe3` | Primary reading card surfaces (high contrast, handmade paper feel) |
| `--lodge-cream` | `#fbf7ef` | Subtle highlight surface on paper cards & form fields |
| `--lodge-ink` | `#241a12` | Primary dark ink text on parchment (WCAG AAA) |
| `--lodge-ink-soft` | `#564538` | Secondary copy on parchment |
| `--lodge-cedar` | `#9c6a3e` | Timber accents, borders, wood framing |
| `--lodge-amber` | `#d9922c` | Primary CTA, golden lantern glow, peak highlights |
| `--lodge-amber-bright` | `#f3be5e` | Emissive highlight / hover warmth |
| `--lodge-olive` | `#384e3c` | Golan oak/olive primary brand accent, kosher seal, tables |
| `--lodge-olive-light` | `#557256` | Muted botanical accents & secondary badges |
| `--lodge-crimson` | `#a63a2b` | Maple pin neck stripes, laser tag beacon accent, alerts |
| `--vr-accent-blue` | `#58a6ff` | **Framed accent only:** VR portal Fresnel edge & subtle ring glow |
| `--vr-accent-violet` | `#8b6bff` | **Framed accent only:** VR portal secondary prism edge |
| `--lt-accent-emerald` | `#32c48d` | **Framed accent only:** Laser tag two-tier beacon strip |

## 3. Typography (Full Bilingual Hebrew RTL + English LTR)
- **Display / Headings:** `Rubik` (500–800) — chunky, rounded, warm display face with crisp native Hebrew glyphs echoing the GO.Land logo.
- **Body / UI:** `Heebo` (400–700) — clean, warm, highly readable Hebrew & Latin sans-serif.
- **Handwritten / Brush Accent:** `Caveat` (English) & `Suez One` / `Amatic SC` (Hebrew handwritten taglines & short callouts, never body prose).
- All numbers in pricing/hours tables use `font-variant-numeric: tabular-nums`.
- Brand token `GO.Land` is always wrapped in `<bdi dir="ltr">GO.Land</bdi>` inside Hebrew RTL text so the period and letter ordering never invert!

## 4. Motion System & Scroll Choreography
- **3D Engine:** Fixed full-viewport R3F `<Canvas>` (`dpr` capped `1.5` mobile / `2.0` desktop, `shadows="percentage"`, ACES Filmic tone mapping, selective Bloom `threshold=1.12, intensity=0.38`), `pointer-events: none` so live HTML remains effortless to tap/scroll.
- **Deterministic Progress Bus:** `window.__motionQA = { seek(progress: number) }` jumps Lenis/scroll progress directly, snaps 3D camera + shader morph uniforms deterministically, and exposes `getChapter()` & `getStats()`.
- **Scroll Curves & Durations:**
  - Strong UI ease-out: `cubic-bezier(0.23, 1, 0.32, 1)` (`--ease-out`)
  - Drawer / sheet ease: `cubic-bezier(0.32, 0.72, 0, 1)` (`--ease-drawer`)
  - Micro-interactions: `150–240ms`; button active press `scale(0.97)` (`140ms`); modals/drawers `260–420ms`
  - Springs: `{ type: 'spring', stiffness: 280, damping: 28 }` for tactile tab indicators (`layoutId`), magnetic hover cards, and mobile bottom dock.
- **CSS Scroll Discipline:**
  - `overflow: clip` (never `overflow: hidden`) on scroll/sticky ancestors.
  - `animation-timeline` always declared **after** the `animation` shorthand.
  - Only GPU-composited properties (`transform`, `opacity`, `clip-path`, shader uniforms).
  - Pointer-delta gating before triggering 3D mouse parallax so scroll never induces accidental hover sway.
- **Reduced Motion & Graceful Fallback:**
  - `@media (prefers-reduced-motion: reduce)` and WebGL context-loss render a warm layered Golan golden-hour static CSS/SVG shader fallback with instant opacity end-states and zero transform travel.
  - Optional Pause Motion toggle in the floating utility dock.

## 5. Storyboard (Scroll Chapters × Procedural 3D Stage)

| Progress | Chapter | Visitor Question | Procedural 3D Stage Transformation | UI / Premade Component |
| --- | --- | --- | --- | --- |
| `0.00–0.16` | **Hero — Golan Horizon** | What is GO.Land and why does it matter? | Rolling procedural basalt-ridge terrain GLSL shader at golden hour, warm drifting amber embers & olive pollen, suspended brass/timber geometric lodge chandelier | Opening Summer 2028 ribbon, `BlurFade` headline, `ShimmerButton` CTAs, Golan postcard tilted frame |
| `0.16–0.32` | **Pillars & Bowling** | What can we do inside the warm lodge? | 10 lathe-turned glossy maple bowling pins with crimson neck stripes float & snap smoothly into exact 1-2-3-4 triangular rack + marbled basalt-and-amber ball orbiting with rim reflections | Interactive 4-pillar switcher (`layoutId`), framed `bowling-lanes-lodge.jpg` card, Bowling specials accordion (Power Play, League, Erev Shabbat, Punch card) |
| `0.32–0.47` | **VR Arena** | What makes multiplayer VR feel social and cinematic? | Warm oak timber portal frame housing a faceted translucent glass/crystal polyhedral ring with **framed neon blue/violet GLSL Fresnel edge glow** & orbiting mission shards | `vr-arena-lodge.jpg` framed in timber bezel with subtle glowing edge accent; strictly virtual-gameplay/missions copy (NO same-room descriptions, NO exclusivity claims) |
| `0.47–0.63` | **Laser Tag** | How does the two-level arena play? | Multi-tier architectural basalt & cedar monolith arena floating in elevation with pulsing amber, crimson & emerald beacon ribbons echoing the two-level cover layout | Embla swipe carousel of all 3 real laser tag photos (`laser-tag-western.jpg`, `laser-tag-entrance.jpg`, `laser-tag-mezzanine.jpg`) + interactive 17-game-modes marquee/tags |
| `0.63–0.77` | **Parties & Groups** | How do birthdays, bar mitzvahs, corporate & IDF events work? | Warm floating lantern cluster intensifies, geometric party canopy rings ascend gently over the basalt ridge | Interactive Party & Group Package Configurator (`shadcn` Tabs + Switch + Slider/ToggleGroup calculating exact brief prices with optional Laser Tag / VR add-ons) + `party-loft-mezzanine.jpg` |
| `0.77–0.88` | **Food & Bar** | Is it real Glatt kosher food we actually want? | Soft hearth-glow volumetric embers rise warmer and closer beneath timber arches | Framed `kosher-burger-board.jpg` + clean mobile-first Glatt kosher meat kitchen & bar menu table (`Moatza Datit Golan`) |
| `0.88–1.00` | **Prices, Hours, Visit & Closing** | How much, when open, how do we get there, and how do we join? | Celebratory bokeh lanterns drift upward over serene golden-twilight Golan basalt silhouette | Responsive Prices & Hours table, Peak vs Off-peak legend, Opening Summer 2028 Newsletter + Birthday Club form, Contact form (`alan@go-land.co.il`), Waze / Google Maps deep links, About Us / Soldiers & IDF / Camps / Accessibility drawers (`[ACCESSIBILITY COORDINATOR CONTACT]`) |
