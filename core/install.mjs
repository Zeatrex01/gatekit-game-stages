#!/usr/bin/env node
// Puts GateKit into a game project: node core/install.mjs <game folder> [--dry-run]
// Writes .gatekit/CORE.md, RULES.md, STAGES.md, stages/*.md and stage-lock.mjs (GateKit owns them: replaced when they
// changed here), creates .gatekit/DECISIONS.md, .gatekit/LATER.md, .gatekit/NOTES.md and GDD.md only when missing (the game owns them:
// never overwritten), and makes the project's AI read the core: an `@.gatekit/CORE.md` line in CLAUDE.md (created
// if missing), and a line in AGENTS.md even on a fresh install.
// GDD.md is the one home of the goal and the next step: the game's old planning files (BOARD.md, README.md,
// NOW.md, STATUS.md, TODO.md) get one line under their title that points to it, so nothing is kept twice.
// Running it again is safe: it only reports what it changed. A real run also adds the game to the owner's local
// list of GateKit games (core/registry.mjs, ~/.gatekit/games.json; never inside the game or this repo).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from './registry.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const target = args.find(a => !a.startsWith('--'));

if (!target) {
    console.error('Usage: node core/install.mjs <game folder> [--dry-run]');
    process.exit(2);
}
const game = path.resolve(target);
if (!fs.existsSync(game) || !fs.statSync(game).isDirectory()) {
    console.error(`No such folder: ${game}`);
    process.exit(2);
}

const IMPORT = '@.gatekit/CORE.md';
const LEGACY_LINE = 'Read `.gatekit/CORE.md` first: the GateKit core (who decides what, when to push back, the principles).';
const AGENTS_LINE = 'Read `.gatekit/CORE.md` first for game tasks. Apply `.gatekit/FEEL.md` and the current GDD.md stage automatically. Preserve the approved action and its consequences. Keep advice and reviews read-only. Separate bot evidence from player observations.';
const DECISIONS = `# Decisions

One line per push-back: what the owner asked, what was done instead, why, and the owner's answer.
Written by the AI working in this game (see .gatekit/CORE.md).

| Date | Asked | Done instead | Why | Owner |
|---|---|---|---|---|

## Project rules

Standing rules the owner stated explicitly ("always", "from now on"), one line each.
`;
const NOTES = `# Notes

Lessons from this game for GateKit, one dated line each, added at the end of a session (see .gatekit/CORE.md).
GateKit's core/harvest.mjs copies new lines into its LESSONS.md.

`;
const LATER = `# Later

Ideas parked because they would grow the game now. The owner can swap one in for something in scope.
At every stage gate each line is sorted: do (next stage's IN list), delete (owner approves) or archive.
Untouched for 30 days: archive candidate. One line each: date, idea, why it waits.
`;

const changes = [];
const write = (rel, text, why) => {
    changes.push(`${why}: ${rel}`);
    if (dryRun) return;
    const file = path.join(game, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
};
const read = rel => (fs.existsSync(path.join(game, rel)) ? fs.readFileSync(path.join(game, rel), 'utf8') : null);

// Select the active instruction file before writing anything. Avoid following a linked override.
function instructions(name) {
    const stat = fs.lstatSync(path.join(game, name), {throwIfNoEntry:false});
    if (stat && (!stat.isFile() || stat.nlink > 1)) {
        console.error('Expected a regular instruction file without links: ' + name);
        process.exit(2);
    }
    return read(name);
}
const targetDoc = instructions('AGENTS.override.md')?.trim() ? 'AGENTS.override.md' : 'AGENTS.md';
const agents = instructions(targetDoc) ?? '';

const OWNED = ['CORE.md', 'RULES.md', 'STAGES.md', 'DECISION.md', 'FEEL.md', 'stage-lock.mjs',
    ...fs.readdirSync(path.join(here, 'stages')).filter(f => f.endsWith('.md')).map(f => `stages/${f}`)];
for (const name of OWNED) {
    const text = fs.readFileSync(path.join(here, name), 'utf8');
    const have = read(`.gatekit/${name}`);
    if (have === null) write(`.gatekit/${name}`, text, 'added');
    else if (have !== text) write(`.gatekit/${name}`, text, 'updated');
}

if (read('.gatekit/DECISIONS.md') === null) write('.gatekit/DECISIONS.md', DECISIONS, 'added');
if (read('.gatekit/LATER.md') === null) write('.gatekit/LATER.md', LATER, 'added');
if (read('.gatekit/NOTES.md') === null) write('.gatekit/NOTES.md', NOTES, 'added');
const notes = [];
// Preserve approved, in-progress games. A fresh or unapproved seed always gets discovery.
const oldGdd = read('GDD.md');
if ((oldGdd === null || /^STAGE:\s*0\b/m.test(oldGdd)) && read('.gatekit/discovery-v05') === null) {
    write('.gatekit/discovery-v05', 'Visual discovery required. See STAGES.md.\n', 'added');
}
if (read('GDD.md') === null) {
    write('GDD.md', fs.readFileSync(path.join(here, 'GDD.md'), 'utf8'), 'added');
    if (hasBuild(game)) notes.push('This game already has a build: STAGE = the earliest unapproved gate; the build ' +
        'is played as that gate\'s evidence and existing art stays (.gatekit/STAGES.md, "A game already halfway").');
}

// One source for the goal: old planning files point to GDD.md instead of repeating it (their text is kept).
const POINTER = '> Goal and next step: [GDD.md](GDD.md) (the one source; not repeated here).';
for (const name of ['BOARD.md', 'README.md', 'NOW.md', 'STATUS.md', 'TODO.md']) {
    const text = read(name);
    if (text === null || text.includes('GDD.md')) continue;
    const lines = text.split('\n');
    const at = /^#\s/.test(lines[0]) ? 1 : 0;
    lines.splice(at, 0, ...(at ? ['', POINTER] : [POINTER, '']));
    write(name, lines.join('\n'), 'pointer to GDD added');
}

// CORE.md is the one file loaded every session; RULES.md, STAGES.md and stages/ are read on demand (CORE.md names them).
const claude = read('CLAUDE.md');
if (claude === null) write('CLAUDE.md', `${IMPORT}\n`, 'added');
else if (!claude.split(/\r?\n/).some(line => line.trim() === IMPORT)) {
    write('CLAUDE.md', `${claude}${claude.endsWith('\n') ? '' : '\n'}\n${IMPORT}\n`, 'core line added');
}

// The stage lock runs as a Claude Code PreToolUse hook; merged into .claude/settings.json, never replacing it.
const LOCK = 'node "$CLAUDE_PROJECT_DIR/.gatekit/stage-lock.mjs" hook';
const settingsText = read('.claude/settings.json');
let settings = null;
try { settings = settingsText === null ? {} : JSON.parse(settingsText); } catch {
    changes.push('skipped: .claude/settings.json could not be read, stage lock not added');
}
if (settings && !JSON.stringify(settings).includes('.gatekit/stage-lock.mjs')) {
    settings.hooks ??= {};
    settings.hooks.PreToolUse ??= [];
    settings.hooks.PreToolUse.push({
        matcher: 'Edit|Write|MultiEdit|NotebookEdit|Bash',
        hooks: [{ type: 'command', command: LOCK, timeout: 10 }],
    });
    write('.claude/settings.json', `${JSON.stringify(settings, null, 2)}\n`, 'stage lock added');
}
// An older install matched file tools only: add Bash so shell writes are checked too.
if (settings && JSON.stringify(settings).includes('.gatekit/stage-lock.mjs')) {
    let widened = false;
    for (const entry of settings.hooks?.PreToolUse ?? []) {
        const ours = (entry.hooks ?? []).some(h => String(h.command).includes('.gatekit/stage-lock.mjs'));
        if (ours && entry.matcher === 'Edit|Write|MultiEdit|NotebookEdit') { entry.matcher += '|Bash'; widened = true; }
    }
    if (widened) write('.claude/settings.json', `${JSON.stringify(settings, null, 2)}\n`, 'stage lock now checks Bash');
}

// The same lock at commit time, for any writer (shell, another AI, a person). An existing pre-commit hook is kept.
const PRECOMMIT = `#!/bin/sh
# GateKit stage lock: refuses a commit holding a file the current stage forbids (.gatekit/STAGES.md).
node .gatekit/stage-lock.mjs staged
`;
if (fs.existsSync(path.join(game, '.git')) && fs.statSync(path.join(game, '.git')).isDirectory()) {
    const hook = read('.git/hooks/pre-commit');
    if (hook === null) {
        write('.git/hooks/pre-commit', PRECOMMIT, 'commit lock added');
        if (!dryRun) fs.chmodSync(path.join(game, '.git/hooks/pre-commit'), 0o755);
    } else if (!hook.includes('.gatekit/stage-lock.mjs')) {
        notes.push('A pre-commit hook already exists; add this line to it for the commit lock: ' +
            'node .gatekit/stage-lock.mjs staged');
    }
}

const eol = agents.includes('\r\n') ? '\r\n' : '\n';
if (!agents.includes(AGENTS_LINE)) {
    const lines = agents.split(/(\r?\n)/);
    const old = lines.includes(LEGACY_LINE);
    const next = old ? lines.map(line => line === LEGACY_LINE ? AGENTS_LINE : line).join('')
        : agents + (agents ? (agents.endsWith('\n') ? eol : eol + eol) : '') + AGENTS_LINE + eol;
    if (Buffer.byteLength(next) > 32768) {
        notes.push('Long instructions in ' + targetDoc + '. Verify the Codex project_doc_max_bytes limit.');
    }
    write(targetDoc, next, old ? 'core line updated' : 'core line added');
}

function hasBuild(dir, depth = 0) {
    if (depth > 3) return false;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
        if (entry.isDirectory() ? hasBuild(path.join(dir, entry.name), depth + 1)
            : /\.(html|js|mjs|ts|gd|tscn|cs|py)$/i.test(entry.name)) return true;
    }
    return false;
}

const prefix = dryRun ? '(dry run, nothing written) ' : '';
if (changes.length === 0) console.log(`${prefix}GateKit already up to date: ${game}`);
else {
    console.log(`${prefix}GateKit: ${game}`);
    for (const change of changes) console.log(`  ${change}`);
}
for (const note of notes) console.log(`Note: ${note}`);
if (!dryRun) register(game);
