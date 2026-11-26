# Feedback techniques

Feedback motion confirms that the interface heard the user. It must be fast, it must never block input, and it must exist for keyboard and touch as well as the mouse.

### Press scale `press-scale`
The control compresses slightly while pressed and springs back on release. It is the cheapest way to make a button feel physical.
```css
.btn { transition: scale var(--dur-1) var(--ease-out); }
.btn:active { scale: 0.97; }
```
- **Timing:** 80 to 150ms down, 200 to 300ms back with mild overshoot
- **Use on:** every button and tappable card
- **Pairs with:** ripple, magnetic
- **Push it:** squash slightly more on one axis for a soft material; shift the shadow up at the same time so it reads as sinking
- **Access:** works for keyboard `:active` too; keep it under reduced motion (it is tiny and conveys state)
- **Cost:** 1

### Ripple `ripple`
A circle expands from the exact contact point and fades, showing where the press happened.
```js
btn.addEventListener('pointerdown', (e) => {
  const r = btn.getBoundingClientRect(), s = document.createElement('span');
  s.className = 'ripple'; s.style.left = `${e.clientX - r.left}px`; s.style.top = `${e.clientY - r.top}px`;
  btn.append(s); s.addEventListener('animationend', () => s.remove());
});
```
- **Timing:** 400 to 600ms, decelerating
- **Use on:** list items, tabs, material-style buttons
- **Pairs with:** press-scale
- **Push it:** start from the center for keyboard activation; use the brand accent at low opacity instead of white
- **Access:** decorative; reduce to an instant color change under reduced motion
- **Cost:** 1

### Fill sweep `fill-sweep`
A color layer slides or grows into the control on hover, often with the label color inverting.
```css
.btn { background: linear-gradient(var(--accent) 0 0) no-repeat left / 0% 100%; transition: background-size var(--dur-3) var(--ease-out); }
.btn:is(:hover, :focus-visible) { background-size: 100% 100%; }
```
- **Timing:** 250 to 400ms
- **Use on:** outline buttons, nav links, table rows
- **Pairs with:** magnetic, underline-draw
- **Push it:** enter from the side the pointer came from; use `clip-path: circle()` from the pointer for a liquid feel
- **Access:** must have a focus twin; contrast must pass in both states
- **Cost:** 1

### Underline draw `underline-draw`
An underline grows from one side on hover and retreats toward the other side on leave.
```css
a { background: linear-gradient(currentColor 0 0) no-repeat right bottom / 0% 1px; transition: background-size var(--dur-2) var(--ease-out); }
a:is(:hover, :focus-visible) { background-position: left bottom; background-size: 100% 1px; }
```
- **Timing:** 200 to 300ms
- **Use on:** inline links, nav items
- **Pairs with:** fill-sweep on buttons
- **Push it:** use `text-decoration-thickness` and `text-underline-offset` transitions for a native version; draw a hand-made SVG stroke for editorial brands
- **Access:** inline body links still need a visible resting underline or another non-color cue
- **Cost:** 1

### Icon morph `icon-morph`
An icon changes into its next state (menu to close, play to pause, plus to minus) so the user sees the cause and the effect.
- **Timing:** 200 to 300ms
- **Use on:** menu toggles, media controls, accordions
- **Pairs with:** height-reveal, dialog-enter
- **Push it:** rotate the lines of a hamburger into an X with `transform-origin` per bar; morph SVG paths with matching point counts
- **Access:** update `aria-expanded` or `aria-pressed` and the accessible name; the morph is a bonus, not the label
- **Cost:** 1

### Spring toggle `spring-toggle`
A switch thumb travels with a slight overshoot while the track color changes.
- **Timing:** 200 to 280ms, overshoot easing
- **Use on:** settings, theme switches
- **Pairs with:** icon-morph (sun to moon)
- **Push it:** stretch the thumb along the track mid-travel, then settle
- **Access:** use a real `<input type="checkbox" role="switch">` or a `<button aria-pressed>`; never color alone
- **Cost:** 1

### Success check `success-check`
After an action completes, a check mark draws itself with a stroke animation and the control briefly confirms.
```css
.check path { stroke-dasharray: 24; stroke-dashoffset: 24; }
.done .check path { stroke-dashoffset: 0; transition: stroke-dashoffset var(--dur-3) var(--ease-out); }
```
- **Timing:** 300 to 450ms, then hold 1 to 2s
- **Use on:** forms, add-to-cart, copy buttons
- **Pairs with:** press-scale, number-roll (cart count)
- **Push it:** morph the button width into a circle, then draw the check; burst a few particles for playful brands only
- **Access:** announce the result with a polite `aria-live` region
- **Cost:** 1

### Skeleton shimmer `skeleton`
Placeholder blocks in the shape of the coming content, with a slow highlight passing across them.
- **Timing:** 1.2 to 1.6s loop
- **Use on:** loading lists, cards and media
- **Pairs with:** reveal-enter when real content arrives
- **Push it:** match the exact layout of the real content so nothing jumps; fade the shimmer out instead of cutting
- **Access:** `aria-busy="true"` on the region; stop the shimmer under reduced motion and keep the static blocks
- **Cost:** 1

### Optimistic state `optimistic`
The interface shows the result immediately (liked, saved, moved) and quietly reverts with an explanation if the server fails.
- **Timing:** instant change, 200ms settle
- **Use on:** likes, toggles, reordering, chat sends
- **Pairs with:** success-check, list-reorder
- **Push it:** show a subtle pending state (reduced opacity) until confirmed
- **Access:** announce failures; never silently revert
- **Cost:** 1
