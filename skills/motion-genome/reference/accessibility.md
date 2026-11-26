# Motion accessibility contract

Every effect in the genome must satisfy all of these. The slop-gate audit checks the ones that can be detected in code.

## The contract

1. **Reduced motion ends visible.** Under `prefers-reduced-motion: reduce`, loops stop, scrubbed and pinned sequences become static layouts, parallax and smooth scrolling turn off, and every piece of content is fully visible. Shortening an animation is not enough; remove movement, keep small fades and color changes if they carry state.
2. **No content behind motion.** Navigation, headline and primary action work before any intro finishes, and without JavaScript.
3. **Focus twins.** Every `:hover` effect has a `:focus-visible` (or `:focus-within`) equivalent. Outlines are never removed without a visible replacement.
4. **The cursor stays.** Never `cursor: none`. A custom follower sits beside the native cursor.
5. **Pause what moves.** Anything that moves, blinks or scrolls automatically for more than five seconds has a pause control or stops on its own.
6. **No flashing.** Nothing flashes more than three times per second.
7. **Meaning is never only motion.** State changes also change text, attributes (`aria-expanded`, `aria-pressed`, `aria-busy`) or announcements.
8. **Split text keeps its name.** Text split into spans keeps an unsplit accessible name, and links or inline markup are never split.
9. **Touch and keyboard parity.** Pointer-only effects are wrapped in `@media (hover: hover) and (pointer: fine)` and are never the only way to reach content.
10. **Hit areas do not move.** Magnetic or tilting controls move an inner layer, not the clickable box.

## Reduced motion patterns

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 1ms !important; animation-iteration-count: 1 !important; transition-duration: 1ms !important; scroll-behavior: auto !important; }
}
```
This global guard is a safety net, not the design. Better: write motion inside `@media (prefers-reduced-motion: no-preference) { ... }` so the default is calm.

```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
if (!reduce.matches) startIntro(); else showFinalState();
reduce.addEventListener('change', () => location.reload()); // or tear down and rebuild
```

## WCAG mapping

| Criterion | Level | What it means for motion |
|---|---|---|
| 2.2.2 Pause, Stop, Hide | A | Auto-moving content over five seconds must be pausable |
| 2.3.1 Three Flashes or Below Threshold | A | No more than three flashes per second |
| 2.3.3 Animation from Interactions | AAA | Motion triggered by interaction can be disabled (honor reduced motion) |
| 2.4.7 Focus Visible | AA | Keyboard focus is always visible |
| 2.4.11 Focus Not Obscured (Minimum) | AA | Sticky headers and animated overlays do not hide the focused element |
| 1.4.3 Contrast (Minimum) | AA | Text passes contrast at every frame of a color transition |
