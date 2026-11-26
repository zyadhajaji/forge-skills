# Surface techniques

Surfaces set the material and the mood. They are the most common source of AI-looking design, so each one needs a reason: a real layer, a brand texture, a state. Only one ambient loop per page.

### Grain `grain`
A fine noise texture over the page or a hero removes the plastic flatness of digital gradients and photos.
```css
body::after { content: ""; position: fixed; inset: 0; pointer-events: none; opacity: .06;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
```
- **Timing:** static, or a stepped shift at 8 to 12 frames per second for film grain
- **Use on:** dark editorial, cinematic and print-inspired brands
- **Pairs with:** gradient-drift, any photography
- **Push it:** blend mode `overlay` on photos; animate only on the hero, static elsewhere
- **Access:** keep opacity low enough that text contrast is unaffected
- **Cost:** 1

### Gradient drift `gradient-drift`
Large soft color fields move very slowly behind content, giving life without distraction.
- **Timing:** 15 to 40s loops
- **Use on:** hero backgrounds, CTA bands
- **Pairs with:** grain (always, to prevent banding)
- **Push it:** derive the colors from the product image; drift with the pointer instead of time
- **Access:** counts as the page's one ambient loop; pause offscreen and under reduced motion
- **Cost:** 2

### Aurora `aurora`
Blurred, layered color ribbons that shift and blend. Beautiful once, generic when used by default.
- **Timing:** 20s or slower
- **Use on:** only when the brand is literally about light, night, energy or atmosphere
- **Pairs with:** grain
- **Push it:** render as a cheap WebGL plane instead of stacked `filter: blur()` layers
- **Access:** heavy blur is costly on low-end devices; static image fallback under reduced motion
- **Cost:** 3

### Glass `glass`
A translucent panel blurs what is behind it, explaining that it floats above the page.
```css
.panel { background: color-mix(in oklab, var(--bg) 70%, transparent); backdrop-filter: blur(16px) saturate(1.2); }
```
- **Timing:** static
- **Use on:** sticky headers, overlays on media, floating toolbars
- **Pairs with:** color-handoff
- **Push it:** strengthen the blur as the header scrolls over content
- **Access:** text on glass must pass contrast over the busiest possible background; never glass on every card
- **Cost:** 2

### Loader `loader`
Shows that work is happening. Determinate progress beats an endless spinner whenever the duration can be estimated.
- **Timing:** spinners 0.8 to 1.2s per turn; show nothing for the first 300 to 500ms to avoid flashes on fast loads
- **Use on:** uploads, generation, page transitions
- **Pairs with:** skeleton, decode
- **Push it:** build the loader from the brand mark; let progress drive a meaningful visual (a line drawing itself)
- **Access:** `role="progressbar"` with `aria-valuenow` when determinate; never block the page behind a decorative intro loader
- **Cost:** 1

### Ambient loop `ambient`
A small, continuous motion (a breathing dot, a rotating badge, a floating object) that makes a page feel alive.
- **Timing:** slow, 4s or more per cycle
- **Use on:** one element per page
- **Pairs with:** anything static
- **Push it:** tie its speed to scroll velocity or time of day
- **Access:** pause offscreen with `IntersectionObserver` and under reduced motion; anything that moves for more than 5 seconds needs a way to pause (WCAG 2.2.2)
- **Cost:** 1
