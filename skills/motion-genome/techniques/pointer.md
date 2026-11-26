# Pointer techniques

Pointer effects are additive. The page must work fully with touch, keyboard and a coarse pointer, so wrap pointer-only visuals in `@media (hover: hover) and (pointer: fine)` and give every one a focus twin.

### Pointer variables `pointer-vars` (infrastructure)
One small script listens to `pointermove` once, then writes the pointer position into CSS custom properties on the elements that care. All visuals live in CSS with `calc()`, so effects stay composable and cheap.
```js
const els = document.querySelectorAll('[data-pointer]');
let e = null, raf = 0;
addEventListener('pointermove', (ev) => { e = ev; raf ||= requestAnimationFrame(write); }, { passive: true });
function write() {
  raf = 0;
  for (const el of els) {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--x', `${e.clientX - r.left}px`);
    el.style.setProperty('--y', `${e.clientY - r.top}px`);
    el.style.setProperty('--nx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3)); // -1..1
    el.style.setProperty('--ny', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
  }
}
```
- **Timing:** smoothing factor 0.1 to 0.25 per frame if you lerp
- **Use on:** anything pointer-reactive
- **Pairs with:** spotlight, tilt, border-light, pointer-parallax
- **Push it:** lerp toward the target for inertia; add `--near` (0 to 1) from distance to the element edge so effects wake before hover; expose page-level `--gx/--gy` on `:root` for one shared parallax
- **Access:** on `focusin`, set the variables to the element center so keyboard users see the same state. Never put information only in a pointer effect.
- **Cost:** 1

### Spotlight `spotlight`
A radial gradient positioned at the pointer lights a surface. Opacity follows hover or proximity, so the light fades in instead of snapping.
```css
.card { position: relative; }
.card::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  background: radial-gradient(320px circle at var(--x) var(--y), color-mix(in oklab, var(--accent) 22%, transparent), transparent 70%);
  opacity: 0; transition: opacity var(--dur-2) var(--ease-out); }
.card:is(:hover, :focus-visible)::before { opacity: 1; }
```
- **Timing:** fade 180 to 300ms
- **Use on:** cards, feature grids, pricing tiers, dark heroes
- **Pairs with:** border-light, press-scale
- **Push it:** use page coordinates so one light travels across a whole grid; blend with `screen` on dark and `multiply` on light; tint the light from each card's own image
- **Access:** decorative only; keep a real `:focus-visible` ring
- **Cost:** 1

### Border light `border-light`
The same pointer light, but masked to a thin ring so only the border glows near the cursor.
```css
.card::after { content: ""; position: absolute; inset: 0; padding: 1px; border-radius: inherit;
  background: radial-gradient(200px circle at var(--x) var(--y), var(--accent), transparent 60%);
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }
```
- **Timing:** follows the pointer; fade 200ms
- **Use on:** dark UI cards, inputs, navigation pills
- **Pairs with:** spotlight (fill at a larger radius, border at a smaller one)
- **Push it:** drive a conic gradient's start angle from the pointer angle so light travels around the ring; animate a registered `@property --angle` for an idle orbit
- **Access:** never the only focus indicator
- **Cost:** 1

### Tilt `tilt`
The element rotates a few degrees toward the pointer inside a perspective, so it reads as a physical card.
```css
.tilt { transform: perspective(900px) rotateX(calc(var(--ny, 0) * -6deg)) rotateY(calc(var(--nx, 0) * 8deg));
  transition: transform var(--dur-3) var(--ease-out); }
```
- **Timing:** settle 300 to 500ms on leave
- **Use on:** product shots, cards, album covers
- **Pairs with:** spotlight (as a glare), pointer-parallax on inner layers
- **Push it:** move inner layers on `translateZ` for depth; add a glare layer whose position is the inverse of the tilt; cap angles lower for large surfaces (3 to 5 degrees)
- **Access:** disable under reduced motion; never tilt text-heavy blocks
- **Cost:** 2

### Magnetic `magnetic`
An element drifts toward the pointer when it comes close, then springs back. It makes a primary action feel alive.
```js
el.addEventListener('pointermove', (e) => {
  const r = el.getBoundingClientRect();
  el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.25}px ${(e.clientY - r.top - r.height / 2) * 0.25}px`;
});
el.addEventListener('pointerleave', () => { el.style.translate = '0 0'; });
```
- **Timing:** return 400 to 600ms with a soft overshoot
- **Use on:** one primary CTA, social icons, a nav logo
- **Pairs with:** press-scale, fill-sweep
- **Push it:** move the label slightly more than the button for parallax; widen the attraction radius with `--near`
- **Access:** keep the hit area fixed (move an inner wrapper, not the button); off under reduced motion
- **Cost:** 1

### Cursor follower `follower`
A shape that trails the pointer with lag, often growing over interactive elements. It sits alongside the native cursor and never replaces it.
```css
.follower { position: fixed; left: 0; top: 0; pointer-events: none; translate: var(--gx-px) var(--gy-px);
  transition: scale var(--dur-2) var(--ease-out); mix-blend-mode: difference; }
```
- **Timing:** lerp 0.12 to 0.2; scale 200ms
- **Use on:** portfolios and editorial sites with large media
- **Pairs with:** media hover previews, magnetic
- **Push it:** show a contextual label ("View", "Drag") over specific targets; reveal a preview image inside the follower
- **Access:** never hide the system cursor; hide the follower on touch and under reduced motion
- **Cost:** 2

### Pointer parallax `pointer-parallax`
Layers move different distances against the pointer so a flat composition gains depth.
```css
.layer { translate: calc(var(--gx, 0) * var(--depth) * 1px) calc(var(--gy, 0) * var(--depth) * 1px); }
```
- **Timing:** lerp 0.08 to 0.15
- **Use on:** heroes with cutouts, illustrations, product composites
- **Pairs with:** tilt, grain
- **Push it:** combine with scroll parallax on the same layers using separate properties (`translate` for pointer, `transform` for scroll)
- **Access:** under 20px of travel; off under reduced motion
- **Cost:** 1

### Proximity wake `proximity`
Elements react to how close the pointer is, before it touches them. A grid of dots brightens, icons lean in, a menu prepares.
- **Timing:** continuous, smoothed
- **Use on:** dot grids, nav bars, icon rows, docks
- **Pairs with:** pointer-vars (`--near`)
- **Push it:** map proximity to font weight on a variable font; map it to scale on a dock-style row
- **Access:** purely decorative; the hover and focus states carry the real feedback
- **Cost:** 2
