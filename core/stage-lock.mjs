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
    '.mjs', '.cjs', '.py', '.html', '.css', '.shader', '.lua', '.luau']);
const MODEL = new Set(['.blend', '.glb', '.gltf', '.fbx', '.obj']);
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

export function findGdd(file, root) {
    let dir = path.dirname(path.resolve(file));
    const stop = root ? path.resolve(root) : null;
    for (;;) {
        const gdd = path.join(dir, 'GDD.md');
        if (fs.existsSync(gdd)) {
            const text = fs.readFileSync(gdd, 'utf8');
            const m = text.match(STAGE);
            if (m) return { dir, stage: Number(m[1]), gates: approvedGates(text) };
        }
        if (dir === stop || dir === path.dirname(dir)) return null;
        dir = path.dirname(dir);
    }
}

const askOwner = (dir, stage, gate) => `Stage lock: ${dir} is at stage ${stage}, but GDD.md has no approval of gate ` +
    `${gate} ("Approved: gate ${gate} · <name> YYYY-MM-DD (<owner's message>)"). It is written, with a link to or ` +
    `quote of that message, after the owner has played and clearly approved; never on your own (.gatekit/STAGES.md).`;

export function check(file, root) {
    const ext = path.extname(file || '').toLowerCase();
    if (!CODE.has(ext) && !MODEL.has(ext)) return null;
    if (path.resolve(file).split(path.sep).includes('.gatekit')) return null; // GateKit's own files
    const found = findGdd(file, root);
    if (!found) return null;
    const { dir, stage, gates } = found;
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
    const out = spawnSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR'], { encoding: 'utf8' });
    if (out.status !== 0) process.exit(0);
    const top = spawnSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).stdout.trim();
    const reasons = out.stdout.split('\n').filter(Boolean)
        .map(f => [f, check(path.join(top, f), top)]).filter(([, r]) => r);
    if (reasons.length) {
        process.stderr.write('GateKit stage lock refused this commit:\n' +
            reasons.map(([f, r]) => `  ${f}: ${r}`).join('\n') + '\n');
        process.exit(1);
    }
    process.exit(0);
}

async function main(mode) {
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
