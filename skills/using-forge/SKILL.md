---
name: using-forge
description: Use at the start of any web, frontend, UI, design or motion task - building or redesigning a site or page, adding components, animation or interaction, or reviewing frontend code. Routes the work through the Forge skills in the right order and sets the non-negotiables.
---

# Using Forge

Forge is a set of skills for building websites and interfaces that look authored, move with intent and work for everyone. Check this list before any frontend work and load every skill that applies. If there is even a small chance a skill applies, load it.

## The skills

| Skill | Load when |
|---|---|
| `art-direction` | Designing or redesigning a site, page or landing page from a brief |
| `motion-genome` | Adding, choosing, reviewing or debugging any animation, transition or interaction |
| `slop-gate` | Any UI work at all, and always before calling UI work done |

## The flow

1. **Brief.** Understand the product, audience, primary action and real facts. Ask at most one or two questions when the brief is vague. Never invent facts, reviews or statistics.
2. **Direction.** For new pages, `art-direction` writes the direction before code.
3. **Build.** Work inside the project's own system. Motion comes from `motion-genome`: one signature effect, one or two quiet supports.
4. **Audit.** `slop-gate` runs its audit script. Errors block handoff.
5. **Verify.** Render it. Check desktop and mobile widths, keyboard only, reduced motion, and no JavaScript. Then report what you checked, honestly.

For a small edit, skip straight to the build step, but still finish with the audit and a render.

## Non-negotiables

- Real content or clearly marked placeholders. No fake customers, metrics, logos or awards.
- Every hover state has a focus twin. The native cursor and focus outlines stay.
- Every animation has a reduced-motion path that ends with content fully visible.
- Animate transform, opacity, filter and clip-path, not layout properties.
- One signature effect per page, one ambient loop at most, one smooth-scroll engine at most.
- Nothing is "done" until the audit passes and the page has been seen rendered.

## General engineering

For test-driven development, systematic debugging, planning and code review, use a dedicated engineering skill set such as Superpowers if it is installed. Forge covers design, motion and frontend quality.
