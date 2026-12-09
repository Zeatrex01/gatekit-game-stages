#!/usr/bin/env node
// Stage lock for a game with GateKit (core/STAGES.md, "The stage lock"). Installed as .gatekit/stage-lock.mjs and run by Claude
// Code as a PreToolUse hook on Edit, Write, MultiEdit and NotebookEdit:
//   node .gatekit/stage-lock.mjs hook          reads the hook JSON on stdin; exit 2 refuses the write
//   node .gatekit/stage-lock.mjs check <file>  prints what the lock says about writing <file>
// It finds the nearest GDD.md above the file that has a "STAGE: <n>" line and refuses:
//   stage 0-1: code, scene and 3D files (rules first, no build), except at stage 1 the one playable rules file
//              prototype.html next to GDD.md (the owner approves by playing, not reading)
//   stage 2+:  the same, until GDD.md holds an "Approved: <name> YYYY-MM-DD (<owner's message>)" line, written
//              only after the owner said so
//   stage 2-3: 3D model files (art comes at stage 4)
// No GDD.md with a STAGE line above the file: nothing is checked. It guards the file tools, not shell commands.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const CODE = new Set(['.gd', '.gdshader', '.tscn', '.tres', '.cs', '.unity', '.prefab', '.ts', '.tsx', '.js', '.jsx',
    '.mjs', '.cjs', '.py', '.html', '.css', '.shader', '.lua', '.luau']);
const MODEL = new Set(['.blend', '.glb', '.gltf', '.fbx', '.obj']);
const STAGE = /^STAGE:\s*(\d)/m;
const APPROVAL = /^Approved:\s*\S+\s+\d{4}-\d{2}-\d{2}/m;
export const PROTOTYPE = 'prototype.html';

export function findGdd(file, root) {
    let dir = path.dirname(path.resolve(file));
    const stop = root ? path.resolve(root) : null;
    for (;;) {
        const gdd = path.join(dir, 'GDD.md');
        if (fs.existsSync(gdd)) {
            const text = fs.readFileSync(gdd, 'utf8');
            const m = text.match(STAGE);
            if (m) return { dir, stage: Number(m[1]), approved: APPROVAL.test(text) };
        }
        if (dir === stop || dir === path.dirname(dir)) return null;
        dir = path.dirname(dir);
    }
}

export function check(file, root) {
    const ext = path.extname(file || '').toLowerCase();
    if (!CODE.has(ext) && !MODEL.has(ext)) return null;
    const found = findGdd(file, root);
    if (!found) return null;
    const { dir, stage, approved } = found;
    if (stage === 1 && path.resolve(file) === path.join(dir, PROTOTYPE)) return null;
    if (stage <= 1) {
        return `Stage lock: ${dir} is at stage ${stage}. Code, scenes and models wait for stage 2 (greybox). ` +
            (stage === 1 ? `At stage 1 only ${PROTOTYPE} next to the GDD may be written (from the IN list). ` : '') +
            `Make this stage's output or ask the owner to pass the gate (.gatekit/stages/).`;
    }
    if (!approved) {
        return `Stage lock: ${dir} is at stage ${stage}, but GDD.md has no owner approval line ` +
            `("Approved: <name> YYYY-MM-DD (<owner's message>)"). It is written, with a link to that message, after ` +
            `the owner has played and clearly approved; never on your own (.gatekit/STAGES.md).`;
    }
    if (MODEL.has(ext) && stage < 4) {
        return `Stage lock: ${dir} is at stage ${stage}. Models and art enter at stage 4 (dressing).`;
    }
    return null;
}

async function main(mode) {
    if (mode === 'check') {
        const reason = check(process.argv[3], process.env.CLAUDE_PROJECT_DIR);
        console.log(reason || 'allowed');
        process.exit(reason ? 2 : 0);
    }
    let raw = '';
    for await (const chunk of process.stdin) raw += chunk;
    let input;
    try { input = JSON.parse(raw); } catch { process.exit(0); }
    const ti = input.tool_input || {};
    const reason = check(ti.file_path || ti.notebook_path, process.env.CLAUDE_PROJECT_DIR || input.cwd);
    if (reason) { process.stderr.write(reason + '\n'); process.exit(2); }
    process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv[2] || 'hook');
