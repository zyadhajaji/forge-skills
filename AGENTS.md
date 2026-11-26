# Forge Skills for agents

Before any web, frontend, design or motion work, read `skills/using-forge/SKILL.md` and follow it. It tells you which of these to load:

- `skills/art-direction/SKILL.md`: designing or redesigning a site or page
- `skills/design-system/SKILL.md`: no DESIGN.md or tokens yet, or values have drifted
- `skills/motion-genome/SKILL.md`: any animation, transition or interaction
- `skills/slop-gate/SKILL.md`: any UI work, and always before calling it done
- `skills/ship-check/SKILL.md`: before saying frontend work is done

Run the audit before handoff:

```bash
node skills/slop-gate/scripts/audit.mjs <project>
```

When working on this repository itself, run `npm test` after changing the audit script.
