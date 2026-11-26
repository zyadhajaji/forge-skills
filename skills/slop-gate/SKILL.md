---
name: slop-gate
description: Use while creating, editing or reviewing any website, app UI, landing page, component or design code, and before calling UI work done. A passive quality gate that catches generic AI design defaults, incoherent visual choices, fake proof, accessibility and motion defects, backed by a zero-dependency audit script that must pass. Preserves the chosen art direction instead of forcing a neutral redesign.
---

# Slop Gate

Act as a passive design quality gate. Keep the product's direction, personality and useful choices. Catch generic defaults and real defects before they compound, then prove it with the audit.

## Core judgment

Slop is not a color, font, gradient, card or animation. It is a choice made by reflex instead of for the product.

Treat a choice as suspect when several of these are true:

- it could be pasted into an unrelated product unchanged
- it repeats a familiar generated-design pattern
- it conflicts with the local design system or nearby sections
- it communicates no useful information, state, action, hierarchy or brand meaning
- it competes with content, weakens trust, or makes the interface harder to use

Do not guess whether AI made the artifact. Judge the visible result.

## Apply passively

For every UI task:

1. Read local instructions, tokens, `DESIGN.md`, screenshots, references and existing components before choosing a direction.
2. Identify the product, audience, primary task, primary action, content hierarchy and one visual thesis for the surface.
3. Preserve established decisions unless the user asks for a redesign.
4. Run the quality gates below whenever you add a section, component, effect or state.
5. **Run the audit** (next section) and fix every error.
6. Render the result at relevant viewports and inspect the actual interface, not only the source.

For a narrow edit, do not widen the task into a site audit. Fix the requested surface and avoid introducing new slop. For a full page, a redesign, or an explicit anti-slop pass, read `reference/patterns.md` and use the relevant sections.

## The audit

```bash
node <this skill folder>/scripts/audit.mjs <project or folder>          # human report
node <this skill folder>/scripts/audit.mjs src --quiet                  # errors and warnings only
node <this skill folder>/scripts/audit.mjs src --json                   # for tooling
node <this skill folder>/scripts/audit.mjs src --strict                 # fail on warnings too
```

Zero dependencies, Node 18 or newer. Add the comment `slop-gate-ignore-file` to a file to skip it (for generated or vendored code). It scans HTML, CSS, SCSS, JS, TS, JSX, TSX, Vue, Svelte and Astro, and skips `node_modules`, build output and minified files. Exit code 1 means errors remain.

| Area | Rules |
|---|---|
| Accessibility | hover without focus twin, outline removed, cursor hidden, image without alt, zoom disabled, autoplay without muted or controls, positive tabindex, clickable div, missing `lang`, Tailwind `hover:` without `focus-visible:` |
| Motion | no reduced-motion handling, two smooth-scroll engines, flash risk, too many infinite loops |
| Performance | `transition: all`, layout-property keyframes, non-passive scroll listeners, `will-change` overuse |
| Taste | default AI purple gradient, side-stripe cards, glass everywhere, gradient text overuse |
| Truth | lorem ipsum and placeholder names left in the page |

Rules:
- Fix every **error** before handoff. Fix **warnings** unless you can state why one is intentional.
- **Notes** are prompts for judgment, not orders.
- A clean audit is necessary, not sufficient. The audit cannot see composition, hierarchy or taste. The gates below and a real render can.

## Compact quality gates

Before keeping a choice, check:

- **System:** Does it use the established type, color, spacing, radius, icon and motion language?
- **Hierarchy:** Is the most important content or action obvious without decorative labels?
- **Composition:** Are alignment, balance, proximity, overlap and negative space intentional at every viewport?
- **Typography:** Are roles distinct, readable and optically spaced without oversized tracking or forced display treatments?
- **Color and material:** Does each gradient, glow, glass layer, border, shadow and accent have a clear role?
- **Product truth:** Are imagery, copy, metrics, screenshots, logos and states specific and honest?
- **Interaction:** Are hover, focus, active, loading, empty, error, disabled, selected and success states present where needed?
- **Motion and access:** Does motion help, stay performant, preserve input and respect reduced motion? (See the motion-genome skill.)

## Removal test

For every suspect element:

1. Name it precisely: selected state, eyebrow, radial light, nested card, icon tile, marquee, fake proof, clipped popover.
2. State what job it performs.
3. Remove it mentally. If meaning, state, action, hierarchy and brand character survive and clarity improves, delete it.
4. If deletion causes a real loss, make the smallest correction using the existing system.
5. Add a replacement only when the interface needs one. Do not compensate with a new effect.

## Design principles

- **Start from context.** Design from evidence: product content, constraints, references and the local system. Extract principles from references; never copy identity, layout, assets or copy.
- **One coherent idea.** One focal point per viewport, one primary action per flow, one visual thesis that type, media, color and motion all serve.
- **Relationships before containers.** Proximity before boxes. Hierarchy before labels. Depth only with a real layering model.
- **Make it specific.** Sections follow this product's story, not a default landing-page sequence. Show real product behavior or honest placeholders.
- **Motion explains something.** State, cause, hierarchy, continuity or space. Otherwise remove it.

## Boundaries

- Do not treat a technique as slop in isolation.
- Do not replace a distinctive choice with a fashionable neutral template.
- Do not prescribe a new font, palette, layout, library or art direction unless the task authorizes it.
- Do not add sections, effects, colors, fonts, assets or dependencies during a cleanup unless they fix a demonstrated loss.
- Do not remove useful density, edge, humor, asymmetry or expressive motion merely because it is unusual.
- Never invent customers, metrics, testimonials, awards, ratings, product screens or activity.

## Verification

Before finishing:

- the audit exits 0 (or every remaining warning is justified in your report)
- the rendered result matches the local system and references
- the primary flow, states and breakpoints have been inspected
- no text clips, overlaps, overflows or loses contrast
- controls stay labeled, reachable, stable and responsive
- every remaining decorative layer has a defensible role

Report the material removals or corrections and why they improved the design. Never return an AI-authorship guess or a numeric taste score.

## References

- `reference/patterns.md`: the full pattern library, organized by area, with high-signal clusters and prompt vocabulary
- `reference/sources.md`: sources and standards
