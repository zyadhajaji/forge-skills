#!/usr/bin/env node
// SessionStart hook: injects the using-forge router so the agent knows the Forge skills exist and when to load them.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let router;
try {
  router = readFileSync(join(root, 'skills', 'using-forge', 'SKILL.md'), 'utf8').replace(/^---[\s\S]*?---\s*/, '');
} catch {
  process.exit(0);
}

const context = `<forge-skills>\nThe Forge skills are installed. Before any web, frontend, design or motion work, load the skills listed below with the Skill tool.\n\n${router}\n</forge-skills>`;

if (process.env.CURSOR_PLUGIN_ROOT) {
  process.stdout.write(JSON.stringify({ additional_context: context }));
} else if (process.env.CLAUDE_PLUGIN_ROOT) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: context } }));
} else {
  process.stdout.write(JSON.stringify({ additionalContext: context }));
}
