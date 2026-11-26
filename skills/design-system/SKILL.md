---
name: design-system
description: Use when a project needs design tokens or a DESIGN.md, when colors, font sizes, spacing, radii or shadows have drifted into many one-off values, when matching the feeling of a reference site, or before building UI in a project that has no written system. Inventories what the code really uses with a zero-dependency script, then decides a three-layer token system and documents it.
---

# Design System

A design system is a set of decisions written down so that every new screen does not reopen them. Most projects already have a system; it is just undocumented and drifting. Start by measuring it.

## When to use

- Starting UI work in a project with no `DESIGN.md` or token file
- The interface looks almost consistent: five grays, eleven font sizes, three radii that should be one
- The user says "make it feel like this site"
- Before a redesign, to know what exists

## Workflow

### 1. Measure what exists

```bash
node <this skill folder>/scripts/tokens.mjs src            # drift report
node <this skill folder>/scripts/tokens.mjs src --md       # draft DESIGN.md from the code
node <this skill folder>/scripts/tokens.mjs src --json     # for tooling
```

It reads CSS, SCSS, Less and the `<style>` blocks and `style` attributes in HTML, Vue, Svelte, Astro, JSX and TSX. It reports token coverage (the share of declarations that use `var(--...)`), counts distinct values per category with a verdict (ok, drifting, out of control), groups near-duplicate colors, and lists the most used values.

### 2. Learn from a reference (optional)

When the user names a reference site, open it in a browser and run `assets/extract-computed.js` in the page. It returns the rendered palette by role, type for headings and body, spacing, radii, shadows and motion. Take the **feeling**: temperature, contrast, type character, density, tempo. Never take the identity: logo, exact palette, copy, imagery or layout.

### 3. Decide in three layers

```
primitive   --gray-50 ... --gray-950, --orange-500, --space-4, --radius-2     raw values, never used directly in components
semantic    --color-bg, --color-text, --color-accent, --space-section            what a value means
component   --button-bg, --card-radius, --nav-height                           only when a component truly needs its own knob
```

Components consume semantic tokens. Themes (dark mode, brands) swap semantic values, never component code. Use `reference/scales.md` for type, spacing, color and contrast defaults.

Collapse the drift report onto the decisions:
- every near-duplicate color group becomes one token
- every font size maps to a step on the type scale
- spacing snaps to the spacing scale
- at most three radii and three shadows
- motion uses the motion-genome tokens (`motion-genome/assets/motion-tokens.css`)

### 4. Write DESIGN.md

Copy `assets/DESIGN.template.md` to the project root and fill it in. Keep it short and decisive. It is read by people and by agents before every UI change, so it must say what to do, not describe history.

### 5. Enforce

- Replace literals with tokens in the files you touch. Do not rewrite the whole codebase unless asked.
- Re-run `tokens.mjs` after a change. Coverage should rise and distinct counts should fall.
- Run the slop-gate audit as usual.

## Rules

- Decide from evidence. The most used value in a near-duplicate group usually wins.
- Name by role, not by look: `--color-danger`, not `--red`. Primitive names may describe the look.
- Every text and background pair passes WCAG contrast (4.5:1 body, 3:1 large text and UI components).
- Define dark mode by swapping semantic tokens, and check contrast again.
- One accent with a meaning. A second accent needs a second meaning.
- Do not introduce a new font, palette or component library unless the user asked for a redesign.

## Files

- `scripts/tokens.mjs`: the inventory and drift report
- `assets/extract-computed.js`: reference site extraction, run in a browser page
- `assets/DESIGN.template.md`: the DESIGN.md template
- `reference/scales.md`: type, spacing, color, radius, shadow and contrast defaults
