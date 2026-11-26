# Transition techniques

Transitions preserve continuity: where did this come from, where did it go, what changed. They are the most useful motion on the web and the most often missing.

### View transition `view-transition`
The browser snapshots the old and new states and animates between them, within a page or across page loads.
```js
// Same document
if (document.startViewTransition) document.startViewTransition(() => render(next)); else render(next);
```
```css
/* Cross document (multi-page sites): opt in on both pages */
@view-transition { navigation: auto; }
::view-transition-old(root), ::view-transition-new(root) { animation-duration: var(--dur-3); }
```
- **Timing:** 250 to 400ms
- **Use on:** route changes, filters, tab switches, theme changes
- **Pairs with:** shared-element via `view-transition-name`
- **Push it:** give the hero image a `view-transition-name` on both pages so it morphs between list and detail; wipe with a `clip-path` keyframe instead of the default crossfade
- **Access:** wrap custom keyframes in `prefers-reduced-motion: no-preference`; move focus to the new main heading after navigation
- **Cost:** 1

### Shared element (FLIP) `flip`
First, Last, Invert, Play: measure an element before and after a layout change, apply the inverse transform, then animate it to zero. The element appears to move smoothly between layouts.
```js
const first = el.getBoundingClientRect(); changeLayout(); const last = el.getBoundingClientRect();
el.animate([{ transform: `translate(${first.left - last.left}px, ${first.top - last.top}px) scale(${first.width / last.width})` }, { transform: 'none' }],
  { duration: 320, easing: 'cubic-bezier(.2,0,0,1)' });
```
- **Timing:** 250 to 400ms
- **Use on:** thumbnails to detail, cards to modals, grid to list
- **Pairs with:** view-transition (which does FLIP for you when available)
- **Push it:** animate border-radius alongside to avoid distorted corners; fade secondary content in after the move lands
- **Access:** instant swap under reduced motion
- **Cost:** 2

### List reorder `list-reorder`
When items are added, removed or sorted, they slide to their new places instead of jumping.
- **Timing:** 200 to 300ms moves, 150ms removals
- **Use on:** todo lists, filters, kanban, carts
- **Pairs with:** flip, optimistic
- **Push it:** collapse removed items' height before removing them so neighbors glide up
- **Access:** announce changes in a live region when they are not caused by the user's own action
- **Cost:** 2

### Height reveal `height-reveal`
Accordions and disclosures animate their height to the content size, not to a guessed max-height.
```css
:root { interpolate-size: allow-keywords; }
details::details-content { height: 0; overflow: clip; transition: height var(--dur-3) var(--ease-out), content-visibility var(--dur-3) allow-discrete; }
details[open]::details-content { height: auto; }
/* Fallback that works today: grid-template-rows from 0fr to 1fr on a wrapper */
```
- **Timing:** 200 to 350ms
- **Use on:** FAQs, menus, filters, read-more
- **Pairs with:** icon-morph
- **Push it:** stagger the revealed children slightly after the height lands
- **Access:** use `<details>`/`<summary>` or a button with `aria-expanded`; content must be reachable when open
- **Cost:** 1

### Dialog enter and exit `dialog-motion`
Modals, popovers and sheets animate in and out, including the exit, using `@starting-style` and discrete transitions.
```css
dialog { opacity: 0; translate: 0 12px; transition: opacity var(--dur-2), translate var(--dur-2) var(--ease-out), overlay var(--dur-2) allow-discrete, display var(--dur-2) allow-discrete; }
dialog[open] { opacity: 1; translate: 0 0; }
@starting-style { dialog[open] { opacity: 0; translate: 0 12px; } }
```
- **Timing:** 180 to 280ms in, faster out
- **Use on:** dialogs, popovers, drawers, toasts
- **Pairs with:** flip (open from the trigger's position)
- **Push it:** scale from the trigger's rect so the dialog grows out of the button that opened it
- **Access:** use native `<dialog>` with `showModal()` or the `popover` attribute for focus handling; Escape closes; focus returns to the trigger
- **Cost:** 1

### Route curtain `curtain`
A full-screen panel wipes across during navigation, covering the swap, then reveals the new page.
- **Timing:** 500 to 800ms total; never block longer than about one second
- **Use on:** portfolios and brand sites with few routes
- **Pairs with:** split-reveal on the incoming headline
- **Push it:** carry the next page's color or title on the curtain itself
- **Access:** skip entirely under reduced motion; never on frequent app navigation
- **Cost:** 2

### Stagger `stagger`
Siblings start one after another so a group reads as a sequence instead of a flash.
```css
.grid > * { animation-delay: calc(var(--i) * 50ms); }
```
- **Timing:** 30 to 80ms per item; cap the total at about 600ms
- **Use on:** card grids, nav items, list entries
- **Pairs with:** reveal-enter, dialog-motion
- **Push it:** stagger from the clicked item outward, or from the center of a grid by distance
- **Access:** under reduced motion, show all at once
- **Cost:** 1
