# Motion performance

A smooth 60fps frame leaves about 16ms for everything, and the main thread is shared with input. Motion that janks feels worse than no motion.

## Rules

- **Compositor only in loops.** Animate `transform` (or `translate`, `scale`, `rotate`), `opacity`, `filter` and `clip-path`. Layout properties (`top`, `left`, `width`, `height`, `margin`, `padding`) force layout on every frame.
- **List transition properties.** Never `transition: all`; it animates things you did not intend and costs more.
- **One rAF loop.** Batch reads (`getBoundingClientRect`) before writes. Do not read layout inside a write loop.
- **Passive listeners.** `scroll`, `touchmove`, `wheel` and `pointermove` listeners use `{ passive: true }`.
- **Observers over scroll math.** Use `IntersectionObserver` for enter and leave, and native scroll-driven animations where possible.
- **`will-change` sparingly.** Only on elements about to animate, and remove it afterwards. Applied everywhere it wastes memory.
- **Blur is expensive.** Large `filter: blur()` and `backdrop-filter` layers cost a lot on low-end GPUs. Keep them small and few.
- **Pause what you cannot see.** Stop loops, videos and canvases when offscreen or when `document.hidden` is true.
- **Respect the device.** Cap canvas pixel ratio at 2. Reduce particle counts and shader quality on low-power devices (`navigator.hardwareConcurrency`, `deviceMemory`, or a quick frame-time probe).

## WebGL and Three.js checklist

- `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`
- Render only when visible; skip frames when nothing changed
- No allocation per frame (reuse vectors, matrices, arrays)
- Compress textures and models (KTX2, Draco or Meshopt); lazy load below the fold
- Handle `webglcontextlost` without breaking the page
- On teardown: cancel the frame, disconnect observers, remove listeners, dispose geometries, materials, textures and render targets, then the renderer

## Cleanup

Single-page apps leak animation. On route change or unmount, kill GSAP timelines and ScrollTriggers (`ctx.revert()` with `gsap.context`), destroy the smooth-scroll instance, disconnect observers and cancel frames.

## Measure

- Chrome DevTools Performance panel with CPU throttling at 4x
- Core Web Vitals: keep CLS near 0 (reserve space for animated content) and INP under 200ms (no heavy work in input handlers)
- Test on a real mid-range phone before calling a heavy effect done
