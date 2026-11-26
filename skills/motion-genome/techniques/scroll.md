# Scroll techniques

Scroll belongs to the user. Effects may follow it, never fight it. Prefer native CSS scroll-driven animations where supported, with a static fallback, and use a JS library (GSAP ScrollTrigger) for pinning and complex timelines.

### Enter reveal `reveal-enter`
Sections fade and rise once as they enter the viewport.
```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .reveal { animation: up linear both; animation-timeline: view(); animation-range: entry 0% entry 60%; }
  }
}
@keyframes up { from { opacity: 0; translate: 0 24px; } }
```
- **Timing:** 500 to 800ms with JS, or an entry range with CSS
- **Use on:** section content, cards, images
- **Pairs with:** stagger, split-reveal for the heading
- **Push it:** reveal with `clip-path: inset(100% 0 0)` for images instead of opacity; stagger children by DOM order
- **Access:** content must be visible if JS or the feature is missing (the `@supports` guard does this); never hide content until scroll with no fallback
- **Cost:** 1

### Scroll timeline `scroll-timeline`
A property is tied directly to scroll progress: a reading bar, a rotating badge, a color shift.
```css
.progress { transform-origin: left; animation: grow linear both; animation-timeline: scroll(root); }
@keyframes grow { from { scale: 0 1; } }
```
- **Timing:** bound to scroll, no duration
- **Use on:** reading progress, long-form stories, decorative badges
- **Pairs with:** sticky-stack, color-handoff
- **Push it:** use named `view-timeline` on a section to drive an element elsewhere on the page
- **Access:** decorative changes only; nothing essential depends on scroll position
- **Cost:** 1

### Pinned scrub `pin-scrub`
A section pins in place while scroll scrubs through a timeline inside it (a product rotating, steps advancing), then releases.
```js
gsap.timeline({ scrollTrigger: { trigger: '.story', pin: true, scrub: true, end: '+=150%' } })
  .to('.device', { rotateY: 25 }).to('.step-2', { autoAlpha: 1 }, '<');
```
- **Timing:** pin length 100 to 200% of the viewport; longer feels like a trap
- **Use on:** one story section per page
- **Pairs with:** three-hero, sticky-stack
- **Push it:** snap to step boundaries with `snap`; tie captions to labels in the timeline
- **Access:** under reduced motion, unpin and show every step stacked; all steps readable without scrolling tricks
- **Cost:** 3

### Sticky stack `sticky-stack`
Cards use `position: sticky` with increasing `top` so each one slides over the previous, and earlier cards shrink back.
```css
.stack > .card { position: sticky; top: calc(10vh + var(--i) * 16px); }
```
- **Timing:** bound to scroll
- **Use on:** process steps, case studies, feature tours
- **Pairs with:** scroll-timeline (scale the covered card down to 0.94)
- **Push it:** darken covered cards; rotate them slightly as they sink
- **Access:** works without JS; keep each card's content fully visible when it is on top
- **Cost:** 1

### Horizontal track `horizontal-track`
Vertical scroll moves a row of panels sideways while the section is pinned.
- **Timing:** pin length about the track width
- **Use on:** galleries, timelines, portfolios
- **Pairs with:** scroll-velocity (skew while moving)
- **Push it:** vary panel widths for rhythm; reveal captions per panel as it reaches center
- **Access:** under reduced motion or on small screens, fall back to native horizontal scroll with snap, or a vertical list; keyboard users must reach every panel
- **Cost:** 3

### Scroll parallax `scroll-parallax`
Layers move at slightly different speeds from the page, adding depth.
- **Timing:** bound to scroll; keep offsets under 5 to 10 percent of the layer height
- **Use on:** hero imagery, section backgrounds
- **Pairs with:** pointer-parallax on separate properties
- **Push it:** scale the image from 1.1 to 1 inside a clipped frame instead of moving it
- **Access:** large parallax triggers vestibular discomfort; off under reduced motion
- **Cost:** 2

### Velocity skew `velocity`
Scroll speed drives a skew, blur or marquee speed, so fast flicks feel energetic and stops feel calm.
- **Timing:** smoothed velocity, decay 300 to 600ms
- **Use on:** image grids, marquees, big type
- **Pairs with:** marquee, horizontal-track
- **Push it:** map velocity to a variable-font width axis
- **Access:** off under reduced motion; cap the skew at a few degrees
- **Cost:** 2

### Color handoff `color-handoff`
The page background and text colors change as each chapter takes over the viewport.
```js
new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (document.body.dataset.theme = e.target.dataset.theme)),
  { rootMargin: '-50% 0px -50% 0px' }).observe(section);
```
- **Timing:** 500 to 800ms color transition
- **Use on:** editorial and portfolio chapters, product color stories
- **Pairs with:** sticky-stack, reveal-enter
- **Push it:** tie the header and cursor colors to the same theme
- **Access:** contrast must pass in every theme and mid-transition
- **Cost:** 1
