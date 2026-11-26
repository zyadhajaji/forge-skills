# Forge Skills

Forge Skills is a set of skills that makes your coding agent design websites and interfaces that look authored, move with intent and work for everyone. It combines art direction, a design system workflow, an open genome of 52 motion techniques, a quality gate and a ship check, backed by three zero-dependency scripts and held together by a router that makes sure your agent uses them.

## Before and after

The same brief, a landing page for a neighbourhood ceramics studio that runs evening wheel classes, built twice.

| Before: a typical generated page | After: built with Forge Skills |
|---|---|
| ![Before: purple gradient hero, gradient text, emoji feature cards](docs/images/before/1440-normal.png) | ![After: warm editorial page with a serif headline, real prices and opening hours](docs/images/after/1440-normal.png) |
| **Audit: 8 errors, 11 warnings, 8 notes** | **Audit: 0 errors, 0 warnings, 0 notes** |
| No reduced motion, hover without focus, outline removed, hidden cursor, zoom disabled, images without alt, lorem ipsum, fake testimonials | Real prices, hours and address, honest placeholders where client content is missing, one signature motion, tokens throughout |
| Token coverage 0%, 15 hardcoded colors | Token coverage 38%, 0 hardcoded colors |

Both pages are in [`demo/`](demo/). Run the audit on them yourself:

```bash
node skills/slop-gate/scripts/audit.mjs demo/before
node skills/slop-gate/scripts/audit.mjs demo/after
```

The "after" page was written by an agent following these skills. The studio is fictional and the page says so. Full-page captures from the ship-check script: [desktop](docs/images/after-full/1440-normal.png), [phone](docs/images/after-full/375-normal.png).

## How it works

It starts the moment you ask for a site, a page or a component. Instead of jumping to the usual hero, three feature cards and a purple gradient, your agent writes a short art direction first: a visual thesis, the page type, the hero, the type and color system, the section story, the motion tempo and where every asset comes from.

When it builds, the motion comes from the genome. It picks one signature effect for the page and one or two quiet supporting effects, takes timings from a real duration and easing scale, and follows an accessibility contract for every single technique: focus twins for hover, reduced-motion paths that end fully visible, no hidden cursors, no flashing, nothing that moves forever without a pause.

If the project has no written system, it measures the one hiding in the code first: every color, font size, spacing value, radius, shadow and duration, with near-duplicates grouped, then writes a `DESIGN.md` with real decisions.

Before it says "done", it runs the slop gate. That is a zero-dependency audit script that scans your HTML, CSS, JS, TS, JSX, Vue, Svelte and Astro for accessibility defects, motion and performance problems, generic AI design defaults and leftover placeholder copy. Errors block handoff. Then the ship check builds the project and screenshots it at phone, tablet and desktop widths with normal motion, reduced motion and JavaScript off, using the Chrome or Edge you already have, and your agent looks at every screenshot before reporting what it checked.

Because a session-start hook loads the router, you do not need to remember any of this. Your agent just knows.

## Installation

### Claude Code (plugin marketplace)

Register this repository as a marketplace:

```bash
/plugin marketplace add zyadhajaji/forge-skills
```

Then install the plugin:

```bash
/plugin install forge-skills@forge-skills
```

### Claude Code (manual)

```bash
git clone https://github.com/zyadhajaji/forge-skills.git
cp -r forge-skills/skills/* ~/.claude/skills/
```

Manual installs skip the session-start hook, so mention "use the Forge skills" at the start of a design task.

### Codex, Cursor and other agents

Copy the folders in `skills/` into your agent's skills directory (for Codex, `~/.codex/skills/`). Agents without skill support can read `AGENTS.md`, which points to every skill.

### Verify installation

Start a new session and ask for something like "Build a landing page for a neighbourhood ceramics studio". Your agent should write an art direction before code, and run the audit before it finishes.

## The audit on its own

The audit works without any agent, on any web project, with Node 18 or newer:

```bash
node skills/slop-gate/scripts/audit.mjs path/to/your/project
node skills/slop-gate/scripts/audit.mjs src --quiet     # errors and warnings only
node skills/slop-gate/scripts/audit.mjs src --json      # for CI and tooling
node skills/slop-gate/scripts/audit.mjs src --strict    # fail on warnings too
```

It exits with code 1 when errors remain, so it can run in CI. Add the comment `slop-gate-ignore-file` to skip generated or vendored files.

| Area | What it catches |
|---|---|
| Accessibility | hover without a focus twin, removed outlines, hidden cursor, images without alt, disabled zoom, autoplay without muted or controls, positive tabindex, clickable divs, missing `lang`, Tailwind `hover:` without `focus-visible:` |
| Motion | no reduced-motion handling, two smooth-scroll engines, flash risk, too many infinite loops |
| Performance | `transition: all`, layout-property keyframes, non-passive scroll listeners, `will-change` overuse |
| Taste | the default AI purple gradient, side-stripe cards, glass everywhere, gradient text overuse |
| Truth | lorem ipsum and placeholder names left in the page |

## The other two scripts

```bash
# Design token inventory: drift report, near-duplicate colors, or a DESIGN.md draft
node skills/design-system/scripts/tokens.mjs src
node skills/design-system/scripts/tokens.mjs src --md > DESIGN.md

# Screenshots at 375, 768 and 1440 with normal motion, reduced motion and JavaScript off
node skills/ship-check/scripts/shots.mjs http://localhost:3000 --out shots
node skills/ship-check/scripts/shots.mjs dist/index.html --widths 375,1440 --full
```

`shots.mjs` uses the Chrome, Chromium or Edge already installed (or `CHROME_PATH`). On Node 22 or newer it drives the browser over the DevTools protocol for true device widths and real media emulation; older Node falls back to Chrome's screenshot flag.

## What's inside

### The skills

- **using-forge**: the router. Loaded at session start, it routes work through the other skills and sets the non-negotiables.
- **art-direction**: writes the direction before code, builds an honest asset system, composes the hero and structures the page by type.
  - Page types: editorial portfolio (with a worked interaction prompt pack), SaaS product, local business, commerce
- **motion-genome**: 52 techniques in seven families, each with a mechanism, a minimal sketch, timing, pairings, ways to push it further, an accessibility contract and a cost.
  - Families: pointer, feedback, text, scroll, transitions, surfaces, depth
  - References: timing scale, accessibility contract with WCAG mapping, performance and cleanup
  - `assets/motion-tokens.css`: drop-in duration and easing tokens with brand tempo presets
- **design-system**: measures the system already in the code, decides three token layers (primitive, semantic, component), and writes `DESIGN.md`.
  - `scripts/tokens.mjs`, a reference-site extractor to run in the browser, a `DESIGN.md` template, and type, spacing, color and contrast scales
- **slop-gate**: a passive design quality gate, a pattern library of generated-design defaults, and the audit script.
- **ship-check**: evidence before claims. Build, audit, screenshots in three modes, a keyboard pass, a performance budget and a checklist for metadata, forms, images and React, Next.js, Vue, Svelte and Astro.
  - `scripts/shots.mjs`

### The flow

1. **Brief.** Understand the product, audience, primary action and real facts.
2. **Direction.** A short art direction before code, and a `DESIGN.md` when the project has none.
3. **Build.** Inside the project's own system, with motion from the genome.
4. **Audit.** The slop gate script. Errors block handoff.
5. **Verify.** The ship check: build, screenshots in every mode, keyboard, performance, and an honest report.

## Philosophy

- **One idea, told everywhere.** Media, type, color and motion serve the same thesis.
- **Motion is information.** It explains state, cause, hierarchy, continuity or space, or it goes.
- **Honesty over theater.** No fake customers, metrics, logos or awards.
- **Accessible by default.** Keyboard, touch, reduced motion and no-JavaScript states are part of the design.
- **Evidence over claims.** The audit and the render decide when it is done.

## Works well with

- [Superpowers](https://github.com/obra/superpowers) for test-driven development, debugging, planning and code review
- [Forge the Motion](https://github.com/zyadhajaji/forgethemotion-skill) to generate complete animated sites from a brief

## Contributing

Add a technique by following the card format in `skills/motion-genome/SKILL.md`. Add an audit rule in `skills/slop-gate/scripts/audit.mjs` with a failing and a passing fixture in `tests/fixtures/`, then run:

```bash
npm test
```

## License

MIT License. See the [LICENSE](LICENSE) file for details.
