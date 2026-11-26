# Depth techniques

3D and WebGL earn their place only when depth, material, texture or spatial response carries the idea. Every canvas needs a static poster, a reduced-motion replacement, offscreen pausing and full cleanup. Read `reference/performance.md` before building any of these.

### CSS 3D construct `css-3d`
Real 3D transforms on DOM elements: card flips, cubes, folded panels, stacked layers. No WebGL needed.
```css
.scene { perspective: 1000px; }
.card { transform-style: preserve-3d; transition: rotate var(--dur-4) var(--ease-in-out); }
.card.flipped { rotate: y 180deg; }
.face { backface-visibility: hidden; }
```
- **Timing:** 500 to 800ms
- **Use on:** flip cards, product boxes, layered hero compositions
- **Pairs with:** tilt, pointer-parallax
- **Push it:** fold a panel along a hinge (`transform-origin` on one edge); stack layers on `translateZ` and tilt the scene
- **Access:** both faces must be reachable by keyboard; flipped content must not be hidden from screen readers when visible
- **Cost:** 2

### Hero object `three-hero`
A single 3D object (a product, a sculpture, a logo form) in a Three.js scene, reacting gently to pointer and scroll.
```js
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(canvas);
function loop(t) { if (visible && !document.hidden) { mesh.rotation.y += 0.002; renderer.render(scene, camera); } raf = requestAnimationFrame(loop); }
```
- **Timing:** idle rotation very slow; pointer response smoothed 0.05 to 0.1
- **Use on:** one hero per site
- **Pairs with:** pin-scrub (rotate through product features)
- **Push it:** match lighting to the brand's photography; use a matcap or a custom shader instead of default materials
- **Access:** static poster image under reduced motion or WebGL failure; the canvas is `aria-hidden` and the headline carries the message
- **Cost:** 4

### Shader image transition `shader-transition`
Two images blend through a displacement or noise texture in a fragment shader, so changes feel liquid or physical.
- **Timing:** 600 to 1200ms
- **Use on:** galleries, project hovers, slideshow changes
- **Pairs with:** horizontal-track, curtain
- **Push it:** drive the displacement strength from scroll velocity; use the brand texture as the displacement map
- **Access:** crossfade instead under reduced motion; images keep real `alt` text in the DOM
- **Cost:** 4

### Particle field `particles`
Many small points move under simple rules (flow fields, attraction, noise). Powerful for data and atmosphere, cliché as background filler.
- **Timing:** continuous; counts as the ambient loop
- **Use on:** data stories, science or space brands, generative identities
- **Pairs with:** pointer-vars (attraction to the cursor)
- **Push it:** form the particles into the brand mark or a meaningful shape on scroll
- **Access:** cap the count by device capability; pause offscreen; static frame under reduced motion
- **Cost:** 4

### Model viewer `model-viewer`
A real product model the user can rotate, zoom and inspect.
- **Timing:** user-driven; auto-rotate slowly only before interaction
- **Use on:** e-commerce, hardware, furniture
- **Pairs with:** flip (open full screen from the thumbnail)
- **Push it:** hotspots that explain features; material swaps for variants
- **Access:** provide image alternatives and a text description; keyboard controls for rotation; compress models (Draco or Meshopt) and lazy load
- **Cost:** 4

### Fluid simulation `fluid`
A GPU fluid simulation responds to the pointer with ink-like motion.
- **Timing:** continuous
- **Use on:** rarely: playful, artistic or experimental brands only
- **Pairs with:** nothing else heavy on the same page
- **Push it:** use it as a reveal mask for an image rather than as decoration
- **Access:** expensive; disable on low-power devices, under reduced motion and on touch by default
- **Cost:** 5
