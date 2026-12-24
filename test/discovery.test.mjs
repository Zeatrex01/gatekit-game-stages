import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { discovery, check, checkCommand } from '../core/stage-lock.mjs';

const keys = ['concept', 'style', 'models', 'plan'];
const choices = keys.map(k => 'Selected: ' + k + ' | B | boards/' + k + '.png | 2026-12-20 | choose B\n');
const gate = i => 'Approved: gate ' + i + ' · owner 2026-12-20 ("approved")\n';
const seed = choices.join('') + gate(0);
const install = fileURLToPath(new URL('../core/install.mjs', import.meta.url));
function project(t, prior = '') {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'visual-gate-'));
    t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
    const write = text => fs.writeFileSync(path.join(cwd, 'GDD.md'), text);
    if (prior) write(prior);
    const run = (...args) => spawnSync(process.execPath, args, { cwd, encoding: 'utf8',
        env: { ...process.env, GATEKIT_HOME: path.join(cwd, '.test-home') } });
    const installed = run(install, cwd);
    assert.equal(installed.status, 0, installed.stderr);
    return { cwd, write, run, blocked: file => check(path.join(cwd, file), cwd) };
}

test('all reviews in order and a separate seed approval are required', () => {
    for (let i = 0; i < 4; i++) {
        assert.equal(discovery(choices.filter((_, j) => j !== i).join('') + gate(0)).next, keys[i]);
    }
    assert.equal(discovery(gate(0) + choices.join('')).next, 'gate 0');
    assert.equal(discovery(seed).next, null);
    assert.equal(discovery(seed.replace('concept.png', 'style.png')).next, 'style');
    assert.equal(discovery(seed.replace('choose B', ' ')).next, 'concept');
    assert.equal(discovery(seed.replace('2026-12-20', '2026-02-30')).next, 'concept');
    assert.equal(discovery(seed.replace('boards/models.png', 'TBD')).next, 'models');
});

test('changing a selection invalidates dependent decisions and later approvals', () => {
    const old = seed + gate(1) + gate(2);
    for (const [i, k] of keys.entries()) {
        const reopened = old + 'Reopen: ' + k + '\n';
        assert.equal(discovery(reopened).next, k);
        assert.equal(discovery(reopened + choices.slice(i).join('')).next, 'gate 0');
        assert.deepEqual([...discovery(reopened + choices.slice(i).join('') + gate(0)).gates], [0]);
    }
    assert.equal(discovery(old + choices[1]).next, 'models');
});

test('fresh installs and legacy stages do not prohibit scoped work', t => {
    const { cwd, write, run, blocked } = project(t);
    assert.equal(JSON.parse(run('.gatekit/stage-lock.mjs', 'status').stdout).mode, 'advisory');
    assert.equal(fs.existsSync(path.join(cwd,'GDD.md')), false);
    for (const text of ['', 'STAGE: 0', 'STAGE: 1', 'STAGE: 2', 'STAGE: 4', 'STAGE: 4\nSTAGE: 0', 'Reopen: style']) {
        write(text);
        for (const file of ['prototype.html', 'src/play.js', 'actor.glb', 'map.tscn']) assert.equal(blocked(file), null);
        assert.equal(checkCommand('cp source.rbxl dest.rbxl', cwd, cwd), null);
        assert.equal(run('.gatekit/stage-lock.mjs','check','src/play.js').status, 0);
    }
});
test('the historical parser remains available but no longer confers permissions', t => {
    const prior = 'STAGE: 0 · Seed\nKeep this brief\n';
    const { cwd, write, blocked } = project(t, prior);
    assert.equal(fs.readFileSync(path.join(cwd, 'GDD.md'), 'utf8'), prior);
    write('STAGE: 1\n' + gate(0));
    assert.equal(blocked('prototype.html'), null);
});
test('staged history is not a commit blocker; existing hook invocation is compatible', t => {
    const { cwd, write, run } = project(t);
    const git = (...args) => assert.equal(spawnSync('git', args, { cwd }).status, 0);
    git('init', '-q');
    fs.writeFileSync(path.join(cwd, 'prototype.html'), 'demo');
    write('STAGE: 0\n');
    git('add','-A');
    assert.equal(run('.gatekit/stage-lock.mjs','staged').status,0);
    assert.equal(run('.gatekit/stage-lock.mjs','hook').status,0);
    assert.equal(run('.gatekit/stage-lock.mjs','check').status,2);
});
