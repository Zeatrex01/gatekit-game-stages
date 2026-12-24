#!/usr/bin/env node
// Compatibility shim for old GateKit hook/check invocations. Historical stages never gate a write.
// It is not an authorization or security boundary. Keep all real project/tool permission checks.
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

// Existing callers expect null to mean no GateKit objection. No historical stage is a permission.
export function check(file, root, index = false) {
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
        console.log(JSON.stringify({ mode: 'advisory', stage: state?.stage ?? null,
            approved: state ? [...state.gates] : [],
            historicalReview: state?.next ?? null,
            focus: 'Choose relevant technical production, gameplay validation or player-facing testing. Historic stages are not active.' }));
        process.exit(0);
    }
    if (mode === 'check') {
        if (!process.argv[3]) { console.error('Usage: node stage-lock.mjs check <file>'); process.exit(2); }
        console.log('advisory only; no stage restriction (not authorization)');
        process.exit(0);
    }
    if (mode === 'staged' || mode === 'hook') {
        // The old optional GateKit-specific hook no longer enforces a workflow.
        // Project security/build hooks still run independently.
        process.exit(0);
    }
    console.error('Usage: node stage-lock.mjs status|check <file>|hook|staged');
    process.exit(2);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv[2] || 'hook');
