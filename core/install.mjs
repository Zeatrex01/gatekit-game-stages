#!/usr/bin/env node
// Install or explicitly refresh project guidance; no new hooks or required GDD records.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from './registry.mjs';
import { createHash } from 'node:crypto';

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
const LEGACY_LINES = new Set([
    'Read `.gatekit/CORE.md` first: the GateKit core (who decides what, when to push back, the principles).',
    'Read `.gatekit/CORE.md` first for game tasks. Apply `.gatekit/FEEL.md` and the current GDD.md stage automatically. Preserve the approved action and its consequences. Keep advice and reviews read-only. Separate bot evidence from player observations.',
    'Read `.gatekit/CORE.md` first: it holds the rules of this project.'
]);
const AGENTS_LINE = 'Read `.gatekit/CORE.md` first for game work and choose relevant guidance in `.gatekit/PRODUCTION.md` and `.gatekit/FEEL.md`. Historic GDD stages are not permissions; preserve real decisions and scope.';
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
Review parked ideas only when relevant; preserve scope and archive rather than delete without authorization.
Untouched for 30 days: archive candidate. One line each: date, idea, why it waits.
`;

const changes = [];
const writes = [];
function safePath(rel) {
    const parts = rel.split('/');
    if (!parts.length || parts.some(x=>!x || x === '..' || x === '.')) throw Error('Invalid project relative path');
    let current = game;
    for (const part of parts) {
        current = path.join(current, part);
        const stat = fs.lstatSync(current,{throwIfNoEntry:false});
        if (stat && (stat.isSymbolicLink() || (current === path.join(game,rel) ? !stat.isFile() || stat.nlink > 1 : !stat.isDirectory())))
            throw Error('Expected regular unlinked project path: ' + rel);
    }
    return current;
}
const write = (rel, text, why) => {
    const file = safePath(rel);
    changes.push(why + ': ' + rel);
    writes.push([file,text]);
};
const read = rel => {
    const file = safePath(rel);
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
};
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

const OWNED = ['CORE.md', 'PRODUCTION.md', 'RULES.md', 'STAGES.md', 'DECISION.md', 'FEEL.md', 'stage-lock.mjs',
    ...fs.readdirSync(path.join(here, 'stages')).filter(f => f.endsWith('.md')).map(f => `stages/${f}`)];
for (const name of OWNED) {
    const text = fs.readFileSync(path.join(here, name), 'utf8');
    const have = read(`.gatekit/${name}`);
    if (have === null) write(`.gatekit/${name}`, text, 'added');
    else if (have !== text) {
        const hash = createHash('sha256').update(have).digest('hex');
        const previous = '.gatekit/history/' + hash + '/' + name;
        if (read(previous) === null) write(previous, have, 'preserved prior kit copy');
        write('.gatekit/' + name, text, 'updated');
    }
}

if (read('.gatekit/DECISIONS.md') === null) write('.gatekit/DECISIONS.md', DECISIONS, 'added');
if (read('.gatekit/LATER.md') === null) write('.gatekit/LATER.md', LATER, 'added');
if (read('.gatekit/NOTES.md') === null) write('.gatekit/NOTES.md', NOTES, 'added');
const notes = [];
// Existing game-owned GDD, notes, planning and old discovery marker are untouched.
// CORE.md points to current selective guidance; historical stage docs are not loaded by default.
const claude = read('CLAUDE.md');
if (claude === null) write('CLAUDE.md', `${IMPORT}\n`, 'added');
else if (!claude.split(/\r?\n/).some(line => line.trim() === IMPORT)) {
    write('CLAUDE.md', `${claude}${claude.endsWith('\n') ? '' : '\n'}\n${IMPORT}\n`, 'core line added');
}

// Never install or modify a hook. Existing GateKit-specific hook commands now call the advisory shim.
const eol = agents.includes('\r\n') ? '\r\n' : '\n';
const lines = agents.split(/(\r?\n)/);
const old = lines.some(line => LEGACY_LINES.has(line));
let wrotePointer = false;
let next = '';
// Own only exact generated lines. Keep other instructions and existing line endings verbatim.
for (let i=0;i<lines.length;i+=2) {
    const line=lines[i], sep=lines[i+1] ?? '';
    if (LEGACY_LINES.has(line) || line === AGENTS_LINE) {
        if (!wrotePointer) { next += AGENTS_LINE + sep; wrotePointer = true; }
    } else next += line + sep;
}
if (!wrotePointer) next += (next ? (next.endsWith('\n') ? eol : eol + eol) : '') + AGENTS_LINE + eol;
if (next !== agents) {
    if (Buffer.byteLength(next) > 32768) notes.push('Long instructions in ' + targetDoc + '. Verify the Codex project_doc_max_bytes limit.');
    write(targetDoc,next,old ? 'core line updated' : 'core line added');
}
if (!dryRun) {
    for (const [file,text] of writes) {
        fs.mkdirSync(path.dirname(file),{recursive:true});
        fs.writeFileSync(file,text);
    }
}
const prefix = dryRun ? '(dry run, nothing written) ' : '';
if (changes.length === 0) console.log(`${prefix}GateKit already up to date: ${game}`);
else {
    console.log(`${prefix}GateKit: ${game}`);
    for (const change of changes) console.log(`  ${change}`);
}
for (const note of notes) console.log(`Note: ${note}`);
if (!dryRun) register(game);
