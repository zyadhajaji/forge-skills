# Forge Skills

Forge Skills is a set of skills that makes your coding agent design websites and interfaces that look authored, move with intent and work for everyone. It combines art direction, an open genome of 52 motion techniques, and a quality gate backed by a real audit script, all held together by a router that makes sure your agent uses them.

## How it works

It starts the moment you ask for a site, a page or a component. Instead of jumping to the usual hero, three feature cards and a purple gradient, your agent writes a short art direction first: a visual thesis, the page type, the hero, the type and color system, the section story, the motion tempo and where every asset comes from.

When it builds, the motion comes from the genome. It picks one signature effect for the page and one or two quiet supporting effects, takes timings from a real duration and easing scale, and follows an accessibility contract for every single technique: focus twins for hover, reduced-motion paths that end fully visible, no hidden cursors, no flashing, nothing that moves forever without a pause.

Before it says "done", it runs the slop gate. That is a zero-dependency audit script that scans your HTML, CSS, JS, TS, JSX, Vue, Svelte and Astro for accessibility defects, motion and performance problems, generic AI design defaults and leftover placeholder copy. Errors block handoff. Then it renders the page and checks it on desktop, mobile, keyboard only and with reduced motion.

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

It exits with code 1 when errors remain, so it can run in CI.

| Area | What it catches |
|---|---|
| Accessibility | hover without a focus twin, removed outlines, hidden cursor, images without alt, disabled zoom, autoplay without muted or controls, positive tabindex, clickable divs, missing `lang`, Tailwind `hover:` without `focus-visible:` |
| Motion | no reduced-motion handling, two smooth-scroll engines, flash risk, too many infinite loops |
| Performance | `transition: all`, layout-property keyframes, non-passive scroll listeners, `will-change` overuse |
| Taste | the default AI purple gradient, side-stripe cards, glass everywhere, gradient text overuse |
| Truth | lorem ipsum and placeholder names left in the page |

## What's inside

### The skills

- **using-forge**: the router. Loaded at session start, it routes work through the other skills and sets the non-negotiables.
- **art-direction**: writes the direction before code, builds an honest asset system, composes the hero and structures the page by type.
  - Page types: editorial portfolio (with a worked interaction prompt pack), SaaS product, local business, commerce
- **motion-genome**: 52 techniques in seven families, each with a mechanism, a minimal sketch, timing, pairings, ways to push it further, an accessibility contract and a cost.
  - Families: pointer, feedback, text, scroll, transitions, surfaces, depth
  - References: timing scale, accessibility contract with WCAG mapping, performance and cleanup
  - `assets/motion-tokens.css`: drop-in duration and easing tokens with brand tempo presets
- **slop-gate**: a passive design quality gate, a pattern library of generated-design defaults, and the audit script.

### The flow

1. **Brief.** Understand the product, audience, primary action and real facts.
2. **Direction.** A short art direction before code.
3. **Build.** Inside the project's own system, with motion from the genome.
4. **Audit.** The slop gate script. Errors block handoff.
5. **Verify.** Render it on desktop, mobile, keyboard only and with reduced motion.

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
