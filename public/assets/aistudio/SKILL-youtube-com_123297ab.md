---
name: design-youtube-com
description: Design system extracted from (1474) YouTube (https://www.youtube.com/). Use when building UI that should match this brand's visual identity.
triggers:
  - "(1474) YouTube"
  - "youtube-com"
  - "design like (1474) YouTube"
  - "(1474) YouTube風"
source: https://www.youtube.com/
extractedAt: 2026-10-30T11:10:42.452Z
tags: ["dark", "rounded", "colorful", "compact", "sans-serif"]
---
# Design System Inspired by (1474) YouTube

> Auto-extracted from `https://www.youtube.com/` on 2026-10-30

## 1. Visual Theme & Atmosphere

High-contrast dark mode with vivid accents — feels modern, technical, and focused.

**Key Characteristics:**
- Roboto as the heading font
- Roboto as the body font for all running text
- Heading weight 500
- Dark background (#0f0f0f) as the primary canvas
- Primary accent `#2d98e1` used for CTAs and brand highlights
- 3 shadow level(s) detected — tinted shadows
- Rounded corners (50px+) creating a friendly, approachable feel
- Tags: dark, rounded, colorful, compact, sans-serif

## 2. Color Palette & Roles

### Primary
- **Primary Accent** (`#2d98e1`) · `--color-primary`: Brand color, CTA backgrounds, link text, interactive highlights.
- **Secondary Accent** (`#2d5ce1`) · `--color-secondary`: Secondary brand, hover states, complementary highlights.
- **Background** (`#0f0f0f`) · `--color-bg`: Page background, primary canvas.
- **Background Secondary** (`#46c992`) · `--color-bg-secondary`: Cards, surfaces, alternating sections.

### Text
- **Text Primary** (`#000000`) · `--color-text`: Headings and body text.
- **Text Secondary** (`#937776`) · `--color-text-secondary`: Muted text, captions, placeholders.

### Borders & Surfaces
- **Border** (`#121212`) · `--color-border`: Dividers, outlines, input borders.

### Full Extracted Palette

| # | Hex | CSS Variable | Role | Area | Contrast |
|---|---|---|---|---|---|
| 1 | `#ffffff` | `--palette-1` | badge | large | text-dark |
| 2 | `#46c992` | `--palette-2` | block | large | text-dark |
| 3 | `#2d98e1` | `--palette-3` | block | large | text-dark |
| 4 | `#2d5ce1` | `--palette-4` | block | large | text-light |
| 5 | `#5b46c9` | `--palette-5` | block | large | text-light |
| 6 | `#45a7c9` | `--palette-6` | block | large | text-dark |
| 7 | `#000000` | `--palette-7` | block | large | text-light |
| 8 | `#937776` | `--palette-8` | block | large | text-light |
| 9 | `#0f0f0f` | `--palette-9` | block | large | text-light |
| 10 | `#f1f1f1` | `--palette-10` | badge | medium | text-dark |
| 11 | `#0000ee` | `--palette-11` | text-accent | small | text-light |
| 12 | `#e1002d` | `--palette-12` | badge | small | text-light |

## 3. Typography Rules

- **Heading Font:** `Roboto`, sans-serif
- **Body Font:** `Roboto`, sans-serif

### Type Hierarchy

| Role | Font | Size | Weight | Line Height | Letter Spacing |
|---|---|---|---|---|---|
| H1 | Roboto | 14px | 500 | 20px | normal |
| H3 | Roboto | 11.7px | 700 | normal | normal |
| Small | YouTube Noto | 11px | 400 | 14.3px | normal |

### Type Scale

| Token | Size | Suggested Usage |
|---|---|---|
| Display | `20px` | headings |
| H1 | `18px` | headings |
| H2 | `16px` | headings |
| H3 | `14px` | headings |
| H4 | `13.3333px` | headings |
| Body L | `12px` | body / supporting text |
| Body | `11.7px` | body / supporting text |
| Small | `10px` | body / supporting text |

## 4. Component Stylings

### Primary Button

```css
.btn-primary {
  background: #ffffff;
  color: #f1f1f1;
  border-radius: 20px;
  padding: 0px 16px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  cursor: pointer;
}
```

### Filled Button

```css
.btn-filled {
  background: #ffffff;
  color: #ffffff;
  border-radius: 0px;
  padding: 0px 0px;
  font-size: 13.3333px;
  font-weight: 400;
  border: 1.25px solid rgb(48, 48, 48);
  cursor: pointer;
}
```

### Ghost Button

```css
.btn-ghost {
  background: transparent;
  color: #f1f1f1;
  border-radius: 50px;
  padding: 0px 16px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  cursor: pointer;
}
```

### Ghost Button 2

```css
.btn-ghost-2 {
  background: transparent;
  color: #000000;
  border-radius: 0px;
  padding: 0px 0px;
  font-size: 13.3333px;
  font-weight: 400;
  border: none;
  cursor: pointer;
}
```

### Ghost Button 3

```css
.btn-ghost-3 {
  background: transparent;
  color: #000000;
  border-radius: 10px;
  padding: 0px 0px;
  font-size: 10px;
  font-weight: 400;
  border: none;
  cursor: pointer;
}
```

### Filled Button 2

```css
.btn-filled-2 {
  background: #000000;
  color: #ffffff;
  border-radius: 50px;
  padding: 0px 16px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  cursor: pointer;
}
```

### Card

```css
.card {
  background: #000000;
  border-radius: 18px;
  padding: 0px;
}
```

## 5. Layout Principles

- **Base spacing unit:** `1px` — use multiples (2px, 3px, 4px, etc.)

### Spacing Scale (extracted from real elements)

| Token | Value | Role |
|---|---|---|
| spacing-1 | `1px` | element |
| spacing-2 | `8px` | element |
| spacing-3 | `12px` | element |
| spacing-4 | `6px` | element |
| spacing-5 | `18px` | element |
| spacing-6 | `16px` | element |
| spacing-7 | `24px` | card |
| spacing-8 | `32px` | card |

### Border Radius Scale

| Token | Value | Element |
|---|---|---|
| radius-card | `50px` | card |
| radius-button | `8px` | button |
| radius-card | `20px` | card |
| radius-button | `10px` | button |
| radius-button | `12px` | button |
| radius-card | `16px` | card |

## 6. Depth & Elevation

| Level | Shadow | Usage |
|---|---|---|
| Mid | `rgba(0, 0, 0, 0.16) 0px 2px 5px 0px, rgba(0, 0, 0, 0.2) 0px 3px 6px 0px` | Dropdowns, popovers |
| Low | `rgba(0, 0, 0, 0.15) 0px 2px 4px 0px` | Cards, subtle elevation |
| Low | `rgba(0, 0, 0, 0.14) 0px 2px 2px 0px, rgba(0, 0, 0, 0.12) 0px 1px 5px 0px, rgba(0...` | Cards, subtle elevation |


## 7. Do's and Don'ts

### Do
- Use `#0f0f0f` as the primary background color
- Use `Roboto` for all headings and `Roboto` for body text
- Use `#2d98e1` as the single dominant accent/CTA color
- Maintain `1px` as the base spacing unit — all gaps should be multiples
- Keep the overall feel dark — use dark surfaces throughout
- Use rounded corners (`50px`+) consistently for all interactive elements
- Embrace bold color combinations — playful energy is the point
- Apply the shadow system for elevation — use the extracted shadow values
- Use weight 500 for headings to match the brand's typographic voice

### Don't
- Don't use colors outside the extracted palette without justification
- Don't substitute Roboto/Roboto with generic alternatives
- Don't use irregular spacing — stick to 1px grid
- Don't introduce bright white surfaces — they break the dark palette
- Don't use sharp corners — they feel hostile in this rounded design language
- Don't use oversized hero text — this brand uses restrained type
- Don't use pure black (#000000) for text — use `#000000` instead
- Don't add decorative elements not present in the original design — no badges, ribbons, banners, or ornaments unless the source site uses them
- Don't invent UI patterns the source site doesn't have — if the original has no NEW badge, don't add one just because a red is in the palette

## 8. Responsive Behavior

| Breakpoint | Width | Notes |
|---|---|---|
| Mobile | < 640px | Single column, stack sections, reduce font sizes ~80% |
| Tablet | 640–1024px | 2-column where appropriate, maintain spacing ratios |
| Desktop | 1024–1440px | Full layout as designed |
| Wide | > 1440px | Max-width container, center content |

- Touch targets: minimum 44×44px on mobile
- Maintain 1px base unit across breakpoints — only scale multipliers

## 9. Agent Prompt Guide

### Quick Color Reference

```
Background:  #0f0f0f
Text:        #000000
Accent:      #2d98e1
Secondary:   #2d5ce1
Border:      #121212
```

### Example Prompts

1. "Build a hero section with a `#0f0f0f` background, `Roboto` heading in `#000000`, and a `#2d98e1` CTA button with 20px radius."
2. "Create a pricing card using background `#46c992`, border `#121212`, `Roboto` for text, and 3px padding."
3. "Design a navigation bar — `#0f0f0f` background, `#000000` links, `#2d98e1` for active state."
4. "Build a feature grid with 3 columns, 3px gap, each card using the card component style."
5. "Create a footer with `#46c992` background, `#000000` text, and 2px padding."

### Iteration Guide

1. Start with layout structure (sections, grid, spacing)
2. Apply colors from the palette — background first, then text, then accents
3. Set typography — font families, sizes from the type scale, weights
4. Add components — buttons, cards, inputs using the specs above
5. Apply border-radius consistently across all elements
6. Add shadows for depth — use the extracted shadow values, not defaults
7. Check responsive behavior — test mobile and tablet layouts
8. Final pass — verify all colors match, spacing is consistent, fonts are correct

## 10. CSS Custom Properties

> 959 custom properties extracted from `:root` / `html` stylesheets.

### Color Variables

| Variable | Value |
|---|---|
| `--yt-light-wash-color` | `rgba(255,255,255,0.3)` |
| `--yt-deprecated-blue-light` | `hsl(205.9,80%,43.1%)` |
| `--yt-deprecated-opalescence-grey-opacity-lighten-3` | `hsla(0,0%,53.3%,0.4)` |
| `--yt-deprecated-opalescence-soft-grey-opacity-lighten-3` | `hsla(0,0%,93.3%,0.4)` |
| `--yt-deprecated-luna-black-opacity-lighten-2` | `hsla(0,0%,6.7%,0.6)` |
| `--yt-deprecated-luna-black-opacity-lighten-3` | `hsla(0,0%,6.7%,0.4)` |
| `--yt-deprecated-luna-black-opacity-lighten-4` | `hsla(0,0%,6.7%,0.2)` |
| `--yt-opalescence-dark-grey` | `hsl(0,0%,20%)` |
| `--yt-deprecated-luna-black` | `hsl(0,0%,6.7%)` |
| `--yt-deprecated-white-opacity-lighten-4` | `hsla(0,0%,100%,0.2)` |
| `--yt-deprecated-opalescence-soft-grey-opacity-lighten-1` | `hsla(0,0%,93.3%,0.8)` |
| `--yt-deprecated-opalescence-soft-grey` | `hsl(0,0%,93.3%)` |
| `--yt-live-chat-action-panel-renderer-fallback-background-color` | `#f2f2f2` |
| `--yt-live-chat-poll-choice-vote-bar-color` | `#e6e6e6` |
| `--yt-live-chat-action-panel-background-color-transparent` | `hsla(0,0%,97%,0.8)` |
| `--yt-live-chat-text-input-field-inactive-underline-color` | `#b8b8b8` |
| `--yt-live-chat-enabled-send-button-color` | `#4285f4` |
| `--yt-live-chat-mention-background-color` | `#ff5722` |
| `--yt-live-chat-deleted-message-color` | `rgba(0,0,0,0.5)` |
| `--yt-live-chat-deleted-message-bar-color` | `rgba(11,11,11,0.2)` |
| `--yt-live-chat-error-message-color` | `hsl(10,51%,49%)` |
| `--yt-live-chat-reconnect-message-color` | `hsla(0,0%,7%,0.2)` |
| `--yt-live-chat-moderator-color` | `hsl(225,84%,66%)` |
| `--yt-live-chat-owner-color` | `hsl(40,76%,55%)` |
| `--yt-live-chat-author-chip-owner-background-color` | `#ffd600` |
| `--yt-live-chat-author-chip-owner-text-color` | `rgba(0,0,0,0.87)` |
| `--yt-live-chat-sponsor-color` | `#107516` |
| `--yt-live-chat-overlay-color` | `hsla(0,0%,0%,0.6)` |
| `--yt-live-chat-banner-gradient-scrim` | `linear-gradient(rgba(255,255,255,0.95),transparent)` |
| `--yt-live-chat-banner-indeterminate-bar-background` | `repeating-linear-gradient(90deg,#fff,#fff 6px,#aaa 0,#aaa 9px)` |
| ... | *(111 more)* |

### Spacing Variables

| Variable | Value |
|---|---|
| `--yt-light-wash-opacity` | `0` |
| `--yt-light-wash-x` | `0` |
| `--yt-light-wash-y` | `0` |
| `--yt-light-wash-size` | `96px` |
| `--ytd-rich-grid-items-per-row` | `4` |
| `--ytd-rich-grid-posts-per-row` | `3` |
| `--ytd-rich-grid-slim-items-per-row` | `6` |
| `--ytd-rich-grid-game-cards-per-row` | `6` |
| `--ytd-rich-grid-mini-game-cards-per-row` | `6` |
| `--ytd-rich-grid-item-margin` | `16px` |
| `--ytd-rich-grid-compact-item-margin` | `4px` |
| `--ytd-rich-grid-shorts-item-margin` | `4px` |
| `--ytd-rich-grid-row-margin` | `32px` |
| `--ytd-rich-grid-gutter-margin` | `16px` |
| `--ytd-rich-grid-item-min-width` | `310px` |
| `--ytd-rich-grid-item-max-width` | `500px` |
| `--ytd-rich-grid-mini-item-min-width` | `240px` |
| `--ytd-rich-grid-mini-item-max-width` | `320px` |
| `--ytd-rich-grid-slim-item-max-width` | `220px` |
| `--yt-live-chat-poll-choice-border-radius` | `2px` |
| ... | *(166 more)* |

### Typography Variables

| Variable | Value |
|---|---|
| `--yt-live-chat-primary-text-color` | `var(--yt-sys-color-baseline--text-primary)` |
| `--yt-live-chat-secondary-text-color` | `var( --yt-deprecated-luna-black-opacity-lighten-2 )` |
| `--yt-live-chat-secondary-text-color-inverse` | `var(--yt-deprecated-grey-2)` |
| `--yt-live-chat-tertiary-text-color` | `var( --yt-deprecated-luna-black-opacity-lighten-3 )` |
| `--yt-live-chat-tertiary-text-color-inverse` | `var( --yt-deprecated-white-1-alpha-30 )` |
| `--yt-live-chat-text-input-field-placeholder-color` | `var( --yt-deprecated-luna-black-opacity-lighten-2 )` |
| `--yt-live-chat-text-input-field-underline-transition-duration` | `0.25s` |
| `--yt-live-chat-mention-text-color` | `var( --yt-sys-color-baseline--overlay-text-primary )` |
| `--yt-live-chat-mention-pill-text-color` | `var( --yt-sys-color-baseline--add-on-orange-text-primary )` |
| `--yt-live-chat-disabled-button-text-color` | `var( --yt-deprecated-luna-black-opacity-lighten-3 )` |
| `--yt-live-chat-author-chip-verified-text-color` | `var(--yt-deprecated-grey-5)` |
| `--yt-live-chat-dialog-text-color` | `var( --yt-deprecated-luna-black-opacity-lighten-2 )` |
| `--yt-live-chat-poll-primary-text-color` | `var( --yt-live-chat-secondary-text-color-inverse )` |
| `--yt-live-chat-poll-secondary-text-color` | `var( --yt-live-chat-secondary-text-color-inverse )` |
| `--yt-live-chat-poll-choice-text-color` | `var( --yt-live-chat-poll-primary-text-color )` |
| `--yt-live-chat-poll-choice-text-padding` | `0 16px` |
| `--yt-live-chat-text-input-field-suggestion-background-color` | `var( --yt-sys-color-baseline--static-white-background )` |
| `--yt-live-chat-toast-text-color` | `var( --yt-sys-color-baseline--overlay-text-primary )` |
| `--yt-live-chat-creator-support-button-font-size` | `inherit` |
| `--yt-pdg-paid-stickers-author-name-font-size` | `14px` |
| ... | *(290 more)* |

### Other Variables

| Variable | Value |
|---|---|
| `--t3a480c2f814ef19c` | `initial` |
| `--t77e217518bcd986b` | `initial` |
| `--tc5e0863356bf5767` | `initial` |
| `--t7a2234c5eadde886` | `initial` |
| `--td340014d093b0821` | `initial` |
| `--tf8c80baf678711b8` | `initial` |
| `--t2986df03ecf88759` | `initial` |
| `--te0c856964146535b` | `initial` |
| `--tf630d2cff7da8057` | `initial` |
| `--tf69032263d26c015` | `initial` |
| `--ta5930fb3c4c7209c` | `initial` |
| `--t1f1729a8e756e8bf` | `initial` |
| `--t53c1a9d86136aded` | `initial` |
| `--t8533f30445e4a126` | `initial` |
| `--tc2512a21369bd447` | `initial` |
| ... | *(307 more)* |
