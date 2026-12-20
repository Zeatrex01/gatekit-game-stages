#!/usr/bin/env node
// Stage lock for a game with GateKit (core/STAGES.md, "The stage lock"). Installed as .gatekit/stage-lock.mjs:
//   node .gatekit/stage-lock.mjs hook          Claude Code PreToolUse hook (Edit, Write, MultiEdit, NotebookEdit, Bash);
//                                              reads the hook JSON on stdin; exit 2 refuses the write
//   node .gatekit/stage-lock.mjs staged        git pre-commit hook: refuses a commit holding a file the stage forbids,
//                                              whoever wrote it (shell, another AI, a person)
//   node .gatekit/stage-lock.mjs check <file>  prints what the lock says about writing <file>
// It finds the nearest GDD.md above the file that has a "STAGE: <n>" line and refuses:
//   stage 0-1: code, scene and 3D files (rules first, no build), except at stage 1 the one playable rules file
//              prototype.html next to GDD.md, once gate 0 is approved
//   stage 2+:  the same, until GDD.md holds the approval of the gate just before this stage:
//              "Approved: gate <n-1> · <name> YYYY-MM-DD (<owner's message>)", written only after the owner said so.
//              An old line without "gate" counts as gate 1 only.
//   stage 2-3: 3D model files (art comes at stage 4)
// GateKit's own files (.gatekit/) and files with no GDD.md STAGE line above them are not checked. A Bash command is checked for files it names
// after a write (redirect, cp, mv, tee, sed -i, PowerShell writes); a script that writes on its own is caught by
// the pre-commit check.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const CODE = new Set(['.gd', '.gdshader', '.tscn', '.tres', '.cs', '.unity', '.prefab', '.ts', '.tsx', '.js', '.jsx',
    '.mjs', '.cjs', '.py', '.html', '.css', '.shader', '.lua', '.luau', '.rbxl', '.rbxlx', '.rbxm', '.rbxmx', '.scn', '.res', '.cpp', '.h', '.hpp', '.htm', '.rs', '.java', '.swift', '.kt', '.umap', '.uasset']);
const MODEL = new Set(['.blend', '.glb', '.gltf', '.fbx', '.obj', '.dae', '.usd', '.usdz', '.stl', '.vox', '.max', '.ma', '.mb', '.spine']);
const STAGE = /^STAGE:\s*(\d)/m;
const GATE_LINE = /^Approved:\s*gate\s+(\d)\b.*\d{4}-\d{2}-\d{2}/gim;
const OLD_LINE = /^Approved:\s*(?!gate\b)\S+\s+\d{4}-\d{2}-\d{2}/im;
export const PROTOTYPE = 'prototype.html';
const WRITES = /(>>?|\btee\b|\bcp\b|\bmv\b|\binstall\b|\bsed\s+(-\w*\s+)*-i|\btouch\b|\bdd\b|\bln\b|Out-File|Set-Content|Add-Content|New-Item|Copy-Item|Move-Item|\bcopy\b|\bmove\b)/i;

export function approvedGates(text) {
    const gates = new Set();
    for (const m of text.matchAll(GATE_LINE)) gates.add(Number(m[1]));
    if (OLD_LINE.test(text)) gates.add(1);
    return gates;
}

const reviews = ['concept', 'style', 'models', 'plan'];
const dateOK = date => /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().startsWith(date);

// Replay the owner's choices. Earlier revisions invalidate every dependent decision.
export function discovery(text) {
    const selected = [];
    const gates = new Set();
    for (const line of text.split(/\r?\n/)) {
        const reopen = /^Reopen: (concept|style|models|plan)$/.exec(line.trim());
        if (reopen) {
            selected.splice(reviews.indexOf(reopen[1]));
            gates.clear();
        } else if (line.startsWith('Selected: ')) {
            const [key, id, board, date, ...proof] = line.slice(10).split('|').map(x => x.trim());
            const n = reviews.indexOf(key);
            if (n < 0 || n > selected.length) continue;
            selected.splice(n);
            gates.clear();
            if (id && board && !selected.includes(board) && dateOK(date) &&
                /^(https:\/\/\S+|[^:]+\.(png|webp|jpe?g|avif|pdf|md))$/i.test(board) &&
                [id, board, proof.join('|').trim()].every(x => x && !/^(?:TBD|pending|<.*>|[-?]+)$/i.test(x))) {
                selected.push(board);
            }
        } else if (selected.length === reviews.length) {
            const gate = /^Approved: gate ([0-6])\b.+?(\d{4}-\d\d-\d\d)\s+\((.+)\)\s*$/i.exec(line);
            if (gate && dateOK(gate[2]) && gate[3].trim() && !gate[3].trim().startsWith('<') &&
                (gate[1] === '0' || gates.has(Number(gate[1]) - 1))) gates.add(Number(gate[1]));
        }
    }
    return { next: reviews[selected.length] || (gates.has(0) ? null : 'gate 0'), gates };
}

function readFromIndex(top, file) {
    const rel = path.relative(top, file).split(path.sep).join('/');
    const r = spawnSync('git', ['show', ':' + rel], { cwd: top, encoding: 'utf8' });
    return r.status === 0 ? r.stdout : null;
}

export function findGdd(file, root, index = false) {
    let dir = path.dirname(path.resolve(file));
    const stop = root ? path.resolve(root) : null;
    for (;;) {
        const gdd = path.join(dir, 'GDD.md');
        const marker = path.join(dir, '.gatekit/discovery-v05');
        const text = index ? readFromIndex(stop, gdd) :
            (fs.existsSync(gdd) ? fs.readFileSync(gdd, 'utf8') : null);
        const m = text?.match(STAGE);
        if (fs.existsSync(marker) || (index && readFromIndex(stop, marker) !== null) ||
            /^DISCOVERY: 0\.5\s*$/m.test(text || '')) {
            const state = discovery(text || '');
            return { dir, stage: m ? Number(m[1]) : 0, ...state,
                next: m ? state.next : 'restore GDD.md and STAGE' };
        }
        if (m) return { dir, stage: Number(m[1]), gates: approvedGates(text) };
        if (dir === stop || dir === path.dirname(dir)) return null;
        dir = path.dirname(dir);
    }
}

const askOwner = (dir, stage, gate) => `Stage lock: ${dir} is at stage ${stage}, but GDD.md has no approval of gate ` +
    `${gate} ("Approved: gate ${gate} · <name> YYYY-MM-DD (<owner's message>)"). It is written, with a link to or ` +
    `quote of that message, after the owner has played and clearly approved; never on your own (.gatekit/STAGES.md).`;

export function check(file, root, index = false) {
    const ext = path.extname(file || '').toLowerCase();
    if (!CODE.has(ext) && !MODEL.has(ext)) return null;
    if (path.resolve(file).split(path.sep).includes('.gatekit')) return null; // GateKit's own files
    const found = findGdd(file, root, index);
    if (!found) return null;
    const { dir, stage, gates } = found;
    if (found.next) return `Stage lock: ${dir} is at stage ${stage}. Pending owner review: ${found.next}. See .gatekit/stages/0-seed.md.`;
    if (stage === 1 && path.resolve(file) === path.join(dir, PROTOTYPE)) {
        return gates.has(0) || gates.has(1) ? null : askOwner(dir, stage, 0);
    }
    if (stage <= 1) {
        return `Stage lock: ${dir} is at stage ${stage}. Code, scenes and models wait for stage 2 (greybox). ` +
            (stage === 1 ? `At stage 1 only ${PROTOTYPE} next to the GDD may be written (from the IN list). ` : '') +
            `Make this stage's output or ask the owner to pass the gate (.gatekit/stages/).`;
    }
    if (!gates.has(stage - 1)) return askOwner(dir, stage, stage - 1);
    if (MODEL.has(ext) && stage < 4) {
        return `Stage lock: ${dir} is at stage ${stage}. Models and art enter at stage 4 (dressing).`;
    }
    return null;
}

// Files a shell command writes, as far as its text shows them.
export function commandTargets(command, cwd) {
    if (!command || !WRITES.test(command)) return [];
    const files = command.match(/[^\s'"<>|;&()]+\.[A-Za-z0-9]+/g) || [];
    return files.filter(f => CODE.has(path.extname(f).toLowerCase()) || MODEL.has(path.extname(f).toLowerCase()))
        .map(f => path.resolve(cwd || process.cwd(), f));
}

export function checkCommand(command, cwd, root) {
    for (const file of commandTargets(command, cwd)) {
        const reason = check(file, root);
        if (reason) return `${reason} (shell command writing ${path.basename(file)})`;
    }
    return null;
}

function staged() {
    const out = spawnSync('git', ['diff', '--cached', '--name-only', '-z', '--diff-filter=ACMR'], { encoding: 'utf8' });
    if (out.status !== 0) process.exit(0);
    const top = spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).stdout.trim();
    const reasons = out.stdout.split('\0').filter(Boolean)
        .map(f => [f, check(path.join(top, f), top, true)]).filter(([, r]) => r);
    if (reasons.length) {
        process.stderr.write('GateKit stage lock refused this commit:\n' +
            reasons.map(([f, r]) => `  ${f}: ${r}`).join('\n') + '\n');
        process.exit(1);
    }
    process.exit(0);
}

// Advice only. Keep discovery, approval and refusal semantics independent.
export function reviewFocus(stage) {
    return [
        'Predict an action, an observable consequence and why the next choice changes. Use concept evidence only.',
        'Compare the simplest repeated tactic with the intended option. Change one constraint and preserve alternatives.',
        'Compare a successful action with a miss or cancel. Trace input, contact, response and recovery at play speed.',
        'Compare ordinary play with practice. Look for unprompted discovery, transfer and a voluntary repeat or stop.',
        'Match the approved view. Inspect silhouette, depth, attachment, contact and occlusion in motion with effects reduced and restored.',
        'Replay a representative action and an adjacent state on the actual build. Check UI overlap, settings and restart where relevant.',
        'Separate observed play, automation and untested claims. Check release scope and preserve the previous verified build.'
    ][stage] ?? "Check the current GDD stage.";
}

async function main(mode) {
    if (mode === 'status') {
        const state = findGdd('GDD.md', process.cwd());
        console.log(JSON.stringify(state ? { stage: state.stage, approved: [...state.gates],
            review: state.next === undefined ? 'legacy' : state.next, focus: reviewFocus(state.stage) } : { error: 'GDD.md not found' }));
        process.exit(state ? 0 : 1);
    }
    if (mode === 'check') {
        const reason = check(process.argv[3], process.env.CLAUDE_PROJECT_DIR);
        console.log(reason || 'allowed');
        process.exit(reason ? 2 : 0);
    }
    if (mode === 'staged') return staged();
    let raw = '';
    for await (const chunk of process.stdin) raw += chunk;
    let input;
    try { input = JSON.parse(raw); } catch { process.exit(0); }
    const ti = input.tool_input || {};
    const root = process.env.CLAUDE_PROJECT_DIR || input.cwd;
    const reason = typeof ti.command === 'string'
        ? checkCommand(ti.command, input.cwd || root, root)
        : check(ti.file_path || ti.notebook_path, root);
    if (reason) { process.stderr.write(reason + '\n'); process.exit(2); }
    process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv[2] || 'hook');
