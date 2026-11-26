# Text techniques

Text motion is the easiest to overdo and the easiest to break for screen readers. Animate presentation, never meaning, and keep the real text in the DOM, selectable and readable without JavaScript.

### Split reveal `split-reveal`
A heading is split into words (or lines) that rise and fade in with a short stagger.
```js
const h = document.querySelector('h1'), text = h.textContent;
h.setAttribute('aria-label', text);
h.innerHTML = text.split(' ').map((w) => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
```
```css
.w { display: inline-block; overflow: clip; }
.w > span { display: inline-block; translate: 0 110%; animation: rise var(--dur-4) var(--ease-out) forwards; animation-delay: calc(var(--i) * 50ms); }
@keyframes rise { to { translate: 0 0; } }
```
- **Timing:** 500 to 800ms per word, 40 to 70ms stagger
- **Use on:** hero headlines, section titles (not body copy)
- **Pairs with:** mask-line, reveal-enter for supporting copy
- **Push it:** split by line instead of word for editorial calm; rotate each word a few degrees on a shared origin; vary the stagger by word length
- **Access:** keep an unsplit accessible name (`aria-label` on the heading or visually hidden text); never split links or inline markup; content visible without JS
- **Cost:** 1

### Line mask `mask-line`
Each line slides up from behind an invisible edge, like type being printed into place.
- **Timing:** 600 to 900ms, 80 to 120ms between lines
- **Use on:** editorial intros, case-study titles
- **Pairs with:** image clip-reveal in the same section
- **Push it:** re-split lines on resize (debounced) so wraps stay correct; reverse the direction on exit
- **Access:** same as split-reveal; re-measure after fonts load (`document.fonts.ready`)
- **Cost:** 2

### Decode `decode`
Characters cycle through random glyphs before resolving into the final text, left to right.
- **Timing:** 400 to 900ms total
- **Use on:** short labels, technical or security brands, loaders
- **Pairs with:** number-roll, grain
- **Push it:** pick glyphs from the brand's own character set; resolve in reading order but with jitter
- **Access:** set the final text as the accessible name up front; never on paragraphs; off under reduced motion
- **Cost:** 1

### Variable axis `variable-axis`
A variable font's weight, width or slant animates on hover, scroll or proximity.
```css
.service-link { font-variation-settings: "wght" var(--w, 400); transition: font-variation-settings var(--dur-3) var(--ease-out); }
.service-link:is(:hover, :focus-visible) { --w: 800; }
```
- **Timing:** 300 to 500ms
- **Use on:** display headings, nav, service lists
- **Pairs with:** proximity, scroll-timeline
- **Push it:** map the width axis to scroll velocity; animate weight per letter across a word like a wave
- **Access:** reserve space so changing width does not reflow lines; keep sizes readable at every stage
- **Cost:** 2

### Number roll `number-roll`
A number counts or rolls digit by digit to its value, showing change and magnitude.
- **Timing:** 600 to 1200ms, decelerating
- **Use on:** stats, prices, counters, cart badges
- **Pairs with:** reveal-enter, success-check
- **Push it:** roll each digit on its own vertical strip like an odometer; use `font-variant-numeric: tabular-nums` so width never jumps
- **Access:** expose the final value immediately to assistive tech; only animate real numbers you can source
- **Cost:** 1

### Marquee `marquee`
A strip of text or logos loops horizontally. Two identical tracks make the loop seamless.
```css
.track { display: flex; width: max-content; animation: slide 30s linear infinite; }
@keyframes slide { to { translate: -50% 0; } }
```
- **Timing:** slow; the reader must be able to read an item
- **Use on:** one strip per page at most
- **Pairs with:** scroll-velocity (speed up with scroll)
- **Push it:** reverse direction with scroll direction; tilt the band a few degrees; pause on hover
- **Access:** must be pausable (WCAG 2.2.2) and paused under reduced motion; duplicate track gets `aria-hidden="true"`; never put the only copy of important text in it
- **Cost:** 1

### Highlight sweep `highlight-sweep`
A marker-style highlight paints behind key words as they enter view.
- **Timing:** 500 to 700ms
- **Use on:** one key phrase per section
- **Pairs with:** split-reveal
- **Push it:** slightly irregular edges via an SVG or a rotated gradient for a hand-made feel
- **Access:** contrast must pass on top of the highlight; meaning cannot rely on it
- **Cost:** 1

### Outline to fill `outline-fill`
Display type starts as an outline and fills in on hover or scroll.
- **Timing:** 400 to 700ms
- **Use on:** oversized service lists, big section titles
- **Pairs with:** variable-axis, scroll-timeline
- **Push it:** fill with a clipped image or video instead of a flat color
- **Access:** outlined text often fails contrast; it must be decorative or large and paired with a readable state
- **Cost:** 1
