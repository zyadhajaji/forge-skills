---
name: art-direction
description: Use when designing or redesigning a website or landing page from a brief - marketing, SaaS, portfolio, agency, local business, e-commerce, launch, or any request for a premium, distinctive, cinematic, Awwwards-quality or "not generic" site. Writes a compact art direction before code, builds an honest asset system, composes the hero and page structure for the page type, then hands motion to motion-genome and quality to slop-gate.
---

# Art Direction

Build a cohesive, memorable site whose visual idea, media, typography and motion tell the same story. "Awwwards quality" is an acceptance bar, never an award claim.

## 1. Write the direction before any code

Inspect the user's references and the existing project first. Extract only high-level traits (hierarchy, pacing, contrast, image treatment, motion tempo). Then write this, short, and show it to the user when the work is large:

```
Visual thesis:   one sentence, the idea every choice serves
Page type:       see page-types/ (editorial portfolio, SaaS product, local business, commerce)
Hero:            the focal asset and the one message + action
Type:            display face, text face, scale, how hierarchy is made
Color:           neutrals + one accent, and what the accent means
Sections:        the story in order, each with its job
Motion:          tempo (precise, calm, playful, cinematic), the one signature effect, scroll engine or none
3D / WebGL:      yes or no, and the reason
Assets:          where every image, icon, logo and video comes from
```

Generate a materially new identity, layout, copy system, imagery and interaction language. Never reuse, trace or closely reproduce reference assets, source code, identity or copy.

## 2. Build an honest asset system

- Generate original imagery when it improves the concept, or use properly licensed media. Keep provenance in the source (a comment or `CREDITS.md`).
- Do not draw illustrations as hand-written SVG paths, CSS art or canvas doodles. Use generated or licensed raster cutouts. Simple brand marks, interface icons, data graphics and a justified shader are fine.
- Photographs for every avatar. Never initials, illustrated heads, silhouettes, or generated people presented as real customers, staff or endorsers.
- One icon family, used consistently (for example Solar, Lucide or Phosphor through Iconify). Real company logos only in truthful contexts. Fictional logos only when disclosed as specimens, never as customer proof. No honest proof means no logo wall.
- Set aspect ratios, crops, `alt` text, loading behavior and missing-media fallbacks deliberately.

## 3. Compose the hero

- The first viewport is the strongest authored moment: one clear message, one primary action, and original imagery, video, interaction or a justified 3D scene.
- Navigation, message and CTA are readable and usable before any intro animation completes.
- The static first frame is complete without JavaScript, video, WebGL or motion.
- Pointer effects are additive and work with touch, keyboard and coarse pointers.

## 4. Structure the page for its type

Load the matching file from `page-types/` and follow its story order:

| Page type | File |
|---|---|
| Studio, agency, photographer, artist, portfolio | `page-types/editorial-portfolio.md` (and its worked interaction pack) |
| SaaS, developer tool, app | `page-types/saas-product.md` |
| Restaurant, clinic, trades, salon, local service | `page-types/local-business.md` |
| Shop, product launch, DTC brand | `page-types/commerce.md` |

If none fits, design the section sequence from the product's own story and the visitor's decision path. Never fall back to hero, three feature cards, testimonials, pricing, FAQ by default.

## 5. Hand off motion and quality

- **Motion:** use the motion-genome skill. One signature effect, one or two quiet supports, timings from its scale, the accessibility contract on every effect. GSAP plus at most one smooth-scroll engine (Lenis or Locomotive Scroll, never both) when the site needs scroll choreography.
- **3D:** only when depth, material or spatial response carries the idea. Static poster, reduced-motion replacement, offscreen pause, full disposal.
- **Quality:** use the slop-gate skill throughout and run its audit before handoff.

## 6. The quality bar

- A complete semantic page, not a hero-only concept: responsive navigation, coherent section progression, real conversion content, final CTA, footer, robust form states, visible focus.
- A distinct art-directed idea, a memorable first viewport, disciplined type and spacing, intentional crops, authored transitions, and every interaction state.
- Performance: responsive images, lazy loading below the fold, bounded transforms, little blur, capped canvas work, nothing animating offscreen.
- Reject generic gradient blobs, ornamental bento grids, glass everywhere, stock component layouts, fake testimonials, invented partnerships and motion with no narrative role.
- Never call the result award-winning without verifiable evidence.

## 7. Validate before handoff

- Run the production build and fix every failure.
- Run the slop-gate audit and fix every error.
- Check desktop and mobile widths, keyboard navigation, visible focus, touch, no-JavaScript content, media fallbacks and reduced motion.
- Search the rendered page and source for placeholders, copied reference identity, unsupported claims, misleading logos and uncredited media.
- Report the direction, asset sources, motion stack, 3D decision, what was validated and any remaining limitation.
