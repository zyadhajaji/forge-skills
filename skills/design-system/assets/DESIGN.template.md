# DESIGN.md

Read this before changing any UI. If a decision here is wrong, change it here first, then in code.

## Thesis
One sentence: what this product should feel like and why.

## Color
| Role | Token | Light | Dark | Use |
|---|---|---|---|---|
| Background | `--color-bg` | | | Page canvas |
| Surface | `--color-surface` | | | Cards, panels, inputs |
| Text | `--color-text` | | | Body and headings |
| Muted | `--color-muted` | | | Secondary text, captions |
| Border | `--color-border` | | | Hairlines, dividers |
| Accent | `--color-accent` | | | The one action or highlight. Meaning: |
| Danger | `--color-danger` | | | Errors, destructive actions |

Rules: one accent with a meaning; every text and background pair passes 4.5:1.

## Typography
| Role | Token | Family | Size | Weight | Line height | Tracking |
|---|---|---|---|---|---|---|
| Display | `--type-display` | | | | | |
| H1 | `--type-h1` | | | | | |
| H2 | `--type-h2` | | | | | |
| Body | `--type-body` | | | | | |
| Small | `--type-small` | | | | | |
| Label | `--type-label` | | | | | |

## Space and layout
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128
- Section padding: 
- Grid: columns, max width, gutters, edge margins

## Shape
- Radii: small, medium, large (at most three)
- Shadows: at most three, each with a job
- Borders: width and color

## Motion
- Tempo: precise, calm, playful or cinematic
- Tokens: motion-genome `motion-tokens.css`
- Signature effect: 
- Reduced motion: what changes

## Imagery and icons
- Photography style and sources
- Icon family and stroke
- What is never used

## Components
List the core components and the one rule that matters most for each.

## Never
- 
