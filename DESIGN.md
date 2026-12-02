---
version: alpha
name: Ink & Stone
description: "A monochrome field-notebook style: a cool stone canvas, borderless white plates, and exactly one inverted black block per screen holding the main fact or action. Centred lowercase titles end with a full stop, captions are tiny tracked uppercase, and every glyph is a solid black silhouette in a disc. Colour is absent; a single desaturated slate-blue may draw one chart line."
colors:
  primary: "#111111"
  accent: "#8FA9C4"
  light:
    canvas: "#F1F2F4"
    surface: "#FFFFFF"
    inverted: "#111111"
    on-inverted: "#FFFFFF"
    on-inverted-secondary: "#A7ABB0"
    well: "#E3E4E6"
    plate-block: "#E3E4E6"
    plate-ground: "#F1F2F4"
    divider: "#E3E4E6"
    ink: "#111111"
    secondary: "#5F6368"
    tertiary: "#A7ABB0"
    chart-line: "#8FA9C4"
  dark:
    canvas: "#000000"
    surface: "#1C1C1E"
    inverted: "#FFFFFF"
    on-inverted: "#111111"
    on-inverted-secondary: "#5F6368"
    well: "#2C2C2E"
    plate-block: "#2C2C2E"
    plate-ground: "#1C1C1E"
    divider: "#2C2C2E"
    ink: "#FFFFFF"
    secondary: "#B4B6BA"
    tertiary: "#6E7074"
    chart-line: "#8FA9C4"
typography:
  hero-figure: { fontFamily: SF Pro Rounded, fontSize: 56px, fontWeight: 600, lineHeight: 1.0, letterSpacing: -1.5px }
  index-figure: { fontFamily: SF Pro Rounded, fontSize: 34px, fontWeight: 500, lineHeight: 1.0, letterSpacing: -0.5px }
  title: { fontFamily: SF Pro Rounded, fontSize: 28px, fontWeight: 600, lineHeight: 1.18, letterSpacing: -0.4px }
  stat-value: { fontFamily: SF Pro Rounded, fontSize: 19px, fontWeight: 600, lineHeight: 1.1, letterSpacing: -0.2px }
  card-title: { fontFamily: SF Pro Rounded, fontSize: 17px, fontWeight: 600, lineHeight: 1.2, letterSpacing: -0.1px }
  body: { fontFamily: SF Pro Rounded, fontSize: 15px, fontWeight: 400, lineHeight: 1.4, letterSpacing: 0px }
  row: { fontFamily: SF Pro Rounded, fontSize: 14px, fontWeight: 400, lineHeight: 1.3, letterSpacing: 0px }
  button: { fontFamily: SF Pro Rounded, fontSize: 15px, fontWeight: 500, lineHeight: 1.0, letterSpacing: 0px }
  caption: { fontFamily: SF Pro Rounded, fontSize: 10px, fontWeight: 500, lineHeight: 1.2, letterSpacing: 1.2px }
  axis: { fontFamily: SF Pro Rounded, fontSize: 9px, fontWeight: 500, lineHeight: 1.0, letterSpacing: 0.8px }
  tab: { fontFamily: SF Pro Rounded, fontSize: 10px, fontWeight: 500, lineHeight: 1.0, letterSpacing: 0px }
rounded:
  marker: 9999px
  tab-item: 9999px
  pill: 9999px
  icon-disc: 9999px
  hero: 20px
  card: 22px
  tile: 20px
  plate: 24px
spacing:
  margin: 16px
  card-padding: 16px
  grid-gap: 12px
  section-gap: 16px
  icon-button: 40px
  pill-height: 44px
  tab-height: 56px
  bottom-inset: 104px
---

# Design System: Ink & Stone (iOS)

All dimensions are iOS points (front matter writes px; 1px = 1pt). Reference device: iPhone 17 Pro, 402pt wide.

## 1. Visual Theme & Atmosphere

A surveyor's notebook printed in one ink. Cool stone `#F1F2F4` canvas; borderless white `#FFFFFF` plates separated purely by value contrast. Plates hold drawn content: figure-ground maps, elevations with dimension lines, dot plots of solid circles.

The signature anchor is the **inverted block**: per screen exactly one element flips to black `#111111` with white type — next-action card, selected tile, hero stat card, or primary capsule. The eye lands there first.

Titles are centred, lowercase, ending in a full stop, under a tiny uppercase tracked caption. Glyphs are filled silhouettes in discs. Primary mode is **light**; dark is a strict inversion for evening content.

**Key Characteristics:**
- Stone canvas `#F1F2F4`, white plates `#FFFFFF`, 20–24pt continuous radius, zero borders, zero shadows
- One inverted black block per screen — the single focal fact or action
- Centred lowercase titles + period, 28pt Semibold
- Uppercase 10pt captions, +1.2pt (≈12 %) tracking, joined by ` · `
- Solid glyphs in 40pt white discs or 24–36pt black discs
- Monochrome plates: grey blocks, black masses, hairline rings
- Floating white tab capsule; selected item in `#E3E4E6` well
- The only hue: slate-blue `#8FA9C4` as one chart line or selection ring

## 2. Color Palette & Roles

### Ink
- **Ink** `#111111`: titles, text, glyphs, inverted fill, landmarks, chart dots.
- **Secondary** `#5F6368`: sentences, struck-through rows, tab labels.
- **Tertiary** `#A7ABB0`: captions, indices (`01`), axes, filter options.

### Surfaces
- **Canvas** `#F1F2F4` — only background; map ground.
- **Surface** `#FFFFFF` — plates, tiles, tab capsule, icon discs.
- **Well** `#E3E4E6` — selected tab, map blocks, gridlines, dividers.
- Dark: `#000000` / `#1C1C1E`, text `#FFFFFF`/`#B4B6BA`/`#6E7074`; inverted block turns white.

### Accent discipline
- **Slate-blue** `#8FA9C4`: one 1.5pt chart line or selection ring. Never fill, text or icon.
- Success/error = weight + glyph in a black disc. No green/red.

Contrast: Ink on Canvas 17.1:1; Secondary on Surface 6.2:1; Tertiary on Surface 2.2:1 — caption/metadata only, never interactive labels.

## 3. Typography & Hierarchy

| Role | Font | Size | Weight | Tracking | Use |
|---|---|---|---|---|---|
| Hero Figure | SF Pro Rounded | 56pt | 600 | −1.5 | Single big count inside the inverted block |
| Index Figure | SF Pro Rounded | 34pt | 500 | −0.5 | Stop number (`03`) in the next-action card |
| Title | SF Pro Rounded | 28pt | 600 | −0.4 | Centred lowercase screen title + period |
| Stat Value | SF Pro Rounded | 19pt | 600 | −0.2 | Stat strips, right column of hero card |
| Card Title | SF Pro Rounded | 17pt | 600 | −0.1 | Tile names, next-action title |
| Body | SF Pro Rounded | 15pt | 400 | 0 | Fact rows, descriptive sentences |
| Row | SF Pro Rounded | 14pt | 400 | 0 | Two-column stop list |
| Button | SF Pro Rounded | 15pt | 500 | 0 | Capsule labels, lowercase |
| Caption | SF Pro Rounded | 10pt | 500 | +1.2 | UPPERCASE eyebrows, units, plate labels |
| Axis | SF Pro Rounded | 9pt | 500 | +0.8 | Chart axes, scale bars |
| Tab | SF Pro Rounded | 10pt | 500 | 0 | Lowercase tab labels |

Principles: Semibold titles, Regular body. Only captions are uppercase. Numerals proportional, same face. Fallback: Lexend.
**Chinese:** PingFang SC Medium for titles with a full-width `。`, PingFang SC Light for body; captions in Chinese drop uppercase and use +0.5pt tracking. Keep the lowercase-plus-period voice for Latin only.

## 4. Component & Surface Craft

- **Top chrome**: no nav bar. Centred caption; 40pt white icon discs left/right, solid 18pt glyph.
- **Map plate**: white, 24pt radius, 8pt inset; blocks `#E3E4E6`, landmarks `#111111`; 2pt dotted route; 22pt white numbered markers with 1.5pt black ring (active: slate ring); destination in concentric hairline rings. Footer: scale bar left, plate caption right.
- **Next-action card**: inverted, 20pt radius, 64pt tall. Index figure, caption over white card title, trailing 36pt white disc with arrow.
- **Stop list**: two columns, 22pt rows, no card. Done = secondary strikethrough; current = Ink Semibold.
- **Filter row**: centred captions 20pt apart; selected = Ink + 4pt dot. No chips.
- **Grid tile**: 2 columns, 20pt radius, ~185×172pt; illustration top 70% (8pt inset), index + title + caption below, trailing 24pt black disc (check/walk). Selected tile inverts.
- **Hero stat card**: inverted; hero figure left, right-aligned stat values, body sentence in `#A7ABB0`.
- **Stat strip**: on canvas; 3–5 columns split by 0.5pt `#E3E4E6` rules 28pt tall.
- **Fact list**: white, 22pt radius; 16pt row padding, separators inset to text.
- **Primary capsule**: black, 44pt, 20pt h-padding, glyph + lowercase label, leading caption.
- **Tab capsule**: floating, ~224×56pt, white, no shadow; three 64×44pt items; selected = `#E3E4E6` inner capsule.

## 5. Layout, Spacing & Rhythm

- Screen margin 16pt; plate padding 16pt (map plates 8pt); grid gap 12pt; section gap 16pt between plates.
- Caption → title 20pt; title → first plate 20pt.
- Bottom inset 104pt to clear the tab capsule.
- 4pt rhythm; plates are full width (370pt) or halves.
- No decorative dividers between sections.

## 6. Data, Media & Interactive States

- **Dot plot**: 9pt black dots stacked, 3pt gap; highlights are hollow 1.5pt rings.
- **Step chart**: 1.5pt `#8FA9C4` line, no fill, 0.5pt gridlines; latest = 8pt black dot + label.
- **Elevation**: black silhouette, 0.5pt tertiary dimension lines, ring callout.
- **Status**: black disc + white check or activity glyph; no coloured tags.
- **Empty**: white plate, lowercase sentence, one black capsule.
- **Selected**: inversion (tile) or well (tab).
- **Pressed**: scale 0.97, opacity 0.85, 120ms.

## 7. Do's & Don'ts

**Do**
- Invert exactly one block per screen to hold the primary fact or action.
- Write titles centred, lowercase, with a terminal full stop.
- Use filled glyphs inside discs — white disc on stone, black disc on white.
- Draw media as monochrome plates: grey blocks, black masses, hairline rings.
- Reserve `#8FA9C4` for a single chart line or selection ring.

**Don't**
- Never use any accent colour for decoration.
- Never use gradients.
- Never use outline icon sets.
- Never add shadows or borders to plates, tiles or the tab capsule.
- Never use coloured category tags or green/red status.
- Never use title case or shouting headlines; uppercase lives only in tiny captions.
- Don't show more than one black capsule or inverted block per screen.
