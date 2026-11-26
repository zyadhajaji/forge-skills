---
name: ship-check
description: Use before saying any frontend work is done, fixed, ready or shipped - websites, pages, components, React, Next.js, Vue, Svelte or Astro apps. Verifies with evidence - screenshots at phone, tablet and desktop widths with normal motion, reduced motion and JavaScript off (zero-dependency script using the installed Chrome or Edge), keyboard pass, performance budget, metadata and framework checks.
---

# Ship Check

Evidence before claims. "It should work" is not a status. A frontend change is done when it has been built, audited and seen.

## The gate

Run these in order. Report what you ran and what you saw. If a step could not run, say so plainly.

### 1. It builds

Run the project's real build (`npm run build` or equivalent) and the type checker and linter if the project has them. Fix every failure. A dev server that renders is not a build.

### 2. It passes the audit

```bash
node <slop-gate skill>/scripts/audit.mjs src --quiet
```

Errors block shipping. Explain any warning you keep.

### 3. It renders, everywhere

```bash
node <this skill folder>/scripts/shots.mjs http://localhost:3000 --out shots
node <this skill folder>/scripts/shots.mjs dist/index.html --widths 375,1440 --modes normal,reduced
```

It uses the Chrome, Chromium or Edge already installed (or `CHROME_PATH`) and writes `<width>-<mode>.png` for widths 375, 768 and 1440 in three modes:
- `normal`
- `reduced`: with `prefers-reduced-motion: reduce`
- `nojs`: a copy of the HTML with scripts removed, to show what exists before JavaScript runs

**Open and look at every screenshot.** Check:
- nothing overflows horizontally, clips, overlaps or hides behind sticky elements at 375px
- the hero message and primary action are visible in the first viewport at every width
- with reduced motion, all content is visible and nothing is stuck mid-animation
- with JavaScript off, the main content and navigation exist (for static and server-rendered sites)

Screenshots are taken at the top of the page. For long pages, also scroll through in a real browser.

### 4. It works without a mouse

In a real browser: Tab through the page from the top. Every interactive element is reachable in a logical order, shows a visible focus indicator, and can be operated with Enter, Space and Escape where expected. Dialogs trap and return focus. Skip link present on content-heavy pages.

### 5. It is fast enough

Budgets for a marketing page on a mid-range phone:

| Metric | Budget |
|---|---|
| Largest Contentful Paint | under 2.5s |
| Interaction to Next Paint | under 200ms |
| Cumulative Layout Shift | under 0.1 |
| JavaScript (compressed, initial) | under 170KB |
| Hero image | under 200KB, modern format, sized for the viewport |

Measure with Lighthouse or the browser's performance panel when available. If you cannot measure, say so and list the risks you see instead.

### 6. The details

Read `reference/checklist.md` for metadata, forms, images, links and framework-specific checks (React, Next.js, Vue, Svelte, Astro). Apply the sections relevant to the change.

## Reporting

End with a short, honest report:

```
Built: yes (npm run build, 0 errors)
Audit: 0 errors, 2 warnings kept (reason)
Screens: 9 captured, checked; fixed overflow at 375px in the pricing table
Keyboard: checked header, menu, form; dialog returns focus
Performance: not measured (no Lighthouse available); hero image is 640KB, should be compressed
Not checked: Safari, real devices
```

Never write "fully tested" or "production ready" unless every line above is a yes.
