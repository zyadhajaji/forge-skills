# Scales and defaults

Defaults for when the project has no opinion yet. A brand decision always overrides them.

## Type scale

Pick a ratio and stop inventing sizes.

| Ratio | Character | Steps from 16px |
|---|---|---|
| 1.125 | Dense, product UI | 12.6, 14.2, 16, 18, 20.3, 22.8, 25.6 |
| 1.200 | Balanced, most sites | 11.1, 13.3, 16, 19.2, 23, 27.6, 33.2, 39.8 |
| 1.250 | Editorial, marketing | 10.2, 12.8, 16, 20, 25, 31.3, 39.1, 48.8 |
| 1.333 | Expressive, big display | 9, 12, 16, 21.3, 28.4, 37.9, 50.5, 67.3 |

Fluid display sizes with `clamp()`:

```css
--type-h1: clamp(2.25rem, 1.5rem + 3.2vw, 4.5rem);
--type-display: clamp(3rem, 1.6rem + 6vw, 8rem);
```

Rules:
- Body text at 16px or more; line height 1.5 to 1.7 for body, 1 to 1.2 for display.
- Line length 45 to 75 characters (`max-width: 65ch`).
- Tighten tracking on large display type (around -0.02em); loosen small uppercase labels (0.04 to 0.08em).
- Two families at most: one display, one text. One family with weight and width contrast is often stronger.
- `font-variant-numeric: tabular-nums` for any number that changes or aligns.

## Spacing scale

`4, 8, 12, 16, 24, 32, 48, 64, 96, 128` (px), as `--space-1` to `--space-10`.

- Related items sit closer than unrelated ones. Use the scale to show grouping before adding boxes.
- Section padding usually two to three steps above component padding.
- Edge margins: 16 to 24px on phones, 40 to 64px on desktop.

## Color

Build palettes in OKLCH so lightness steps look even:

```css
--gray-50:  oklch(98.5% 0.003 250);
--gray-500: oklch(55% 0.01 250);
--gray-950: oklch(15% 0.01 250);
--accent:   oklch(64% 0.19 35);
```

- Neutrals carry 90 percent of the interface. Tint them slightly toward the brand hue instead of pure gray.
- One accent, used for the primary action and true highlights only.
- State colors (success, warning, danger, info) are separate from the brand accent.
- Dark mode is not inverted light mode: lower the chroma of accents, raise surfaces slightly above the background, and avoid pure black.

## Contrast (WCAG 2.2)

| Content | Minimum ratio |
|---|---|
| Body text | 4.5:1 |
| Large text (24px, or 18.66px bold) | 3:1 |
| UI components and focus indicators | 3:1 against adjacent colors |

Check every text token on every surface token, in both themes.

## Radius and shadow

- Radius: pick a personality. Sharp (0 to 2px), soft (6 to 10px) or round (14px and pills). Mixing all three looks unplanned.
- Nested radius: inner radius equals outer radius minus padding.
- Shadows: at most three elevations. Use shadows for real elevation (menus, dialogs), not decoration on every card.

## Breakpoints

Content decides, but common defaults: 480, 768, 1024, 1280, 1536. Prefer container queries for components that live in different widths.
