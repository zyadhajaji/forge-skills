# Timing

Duration scales with distance and surface size. Easing says what kind of thing is moving. Pick from this scale instead of inventing numbers per component.

## Duration scale

| Token | ms | Use for |
|---|---|---|
| `--dur-1` | 100 | Press, color and opacity feedback on small controls |
| `--dur-2` | 200 | Hover states, toggles, tooltips, small popovers |
| `--dur-3` | 300 | Dialogs, menus, accordions, view transitions |
| `--dur-4` | 500 | Section reveals, large panels, headline words |
| `--dur-5` | 800 | Hero intros, curtains, full-screen changes |
| `--dur-6` | 1200 | Rare: cinematic sequences, shader transitions |

Rules of thumb:
- Anything the user triggers and waits on should finish in 300ms or less.
- Exits run at about 70 to 80 percent of the entrance duration.
- Bigger and farther means slower. A 40px move and a full-screen move do not share a duration.
- Loops that set mood run at 4s or slower. Faster loops read as alarms.
- Stagger 30 to 80ms per item and cap the whole group at about 600ms.

## Easing

| Token | Curve | Character |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | Arrives and settles. Default for entrances and hover. |
| `--ease-in` | `cubic-bezier(0.3, 0, 1, 1)` | Leaves and accelerates away. Exits only. |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Moves from one resting place to another on screen. |
| `--ease-emphasized` | `cubic-bezier(0.05, 0.7, 0.1, 1)` | Dramatic deceleration for hero moments. |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Small overshoot. Tactile feedback only, never large surfaces. |
| `linear` | `linear` | Scroll-bound timelines, marquees, rotations. |

For real physics, CSS `linear()` can approximate a spring with many points, or use a spring in the Web Animations API or GSAP.

## Brand tempo

| Tempo | Feels | Shift the scale |
|---|---|---|
| Precise | Software, finance, tools | Shorter (x0.8), `--ease-out`, almost no overshoot |
| Calm | Wellness, luxury, editorial | Longer (x1.3), soft deceleration, no spring |
| Playful | Consumer, kids, games | Normal, spring on feedback, bigger stagger |
| Cinematic | Film, fashion, launches | Longer intros, emphasized easing, one big moment |

## Published systems worth reading

These publish their motion tokens openly and are good sources when a project needs to justify its numbers:
- Material Design 3 motion (durations from 50ms to 1000ms, standard and emphasized easing)
- IBM Carbon motion (productive and expressive curves, durations from 70ms to 700ms)
- Apple Human Interface Guidelines, Motion (principles rather than numbers)
