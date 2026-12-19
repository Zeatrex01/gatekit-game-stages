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

test('fresh install blocks premature builds even after stage edits', t => {
    const { cwd, write, run, blocked } = project(t);
    assert.equal(JSON.parse(run('.gatekit/stage-lock.mjs', 'status').stdout).review, 'concept');
    assert.match(fs.readFileSync(path.join(cwd, 'AGENTS.md'), 'utf8'), /CORE.md/);
    assert.equal(blocked('boards/concept.png'), null);
    assert.equal(blocked('boards/plan.pdf'), null);
    for (const file of ['prototype.html', 'main.luau', 'world.rbxl', 'actor.glb', 'map.tscn', 'game.cs']) assert.ok(blocked(file));
    write('STAGE: 1\n' + gate(0) + gate(1));
    assert.ok(blocked('prototype.html'));
    write('STAGE: 4\n' + gate(3));
    assert.ok(blocked('actor.glb'));
    write('# accidental deletion');
    assert.ok(blocked('main.js'));
    assert.ok(checkCommand('cp source.rbxl dest.rbxl', cwd, cwd));
});

test('approved seed unlocks only stage-appropriate work', t => {
    const { write, blocked } = project(t);
    write('STAGE: 0\n' + seed);
    assert.ok(blocked('prototype.html'));
    write('STAGE: 1\n' + seed);
    assert.equal(blocked('prototype.html'), null);
    assert.ok(blocked('nested/prototype.html'));
    assert.ok(blocked('main.js'));
    write('STAGE: 2\n' + seed + gate(1));
    assert.equal(blocked('main.js'), null);
    assert.ok(blocked('actor.glb'));
    write('STAGE: 4\n' + seed + gate(3));
    assert.ok(blocked('actor.glb'));
    write('STAGE: 4\n' + seed + gate(1) + gate(2) + gate(3));
    assert.equal(blocked('actor.glb'), null);
});

test('upgrading a pending seed preserves its brief and enables visual reviews', t => {
    const prior = 'STAGE: 0 · Seed\nKeep this brief\n';
    const { cwd, write, blocked } = project(t, prior);
    assert.equal(fs.readFileSync(path.join(cwd, 'GDD.md'), 'utf8'), prior);
    write('STAGE: 1\n' + gate(0));
    assert.ok(blocked('prototype.html'));
});

test('pre-commit evaluates the staged approvals, not unstaged decisions', t => {
    const { cwd, write, run } = project(t);
    const git = (...args) => assert.equal(spawnSync('git', args, { cwd }).status, 0);
    git('init', '-q');
    fs.writeFileSync(path.join(cwd, 'prototype.html'), 'demo');
    git('add', '-A');
    write('STAGE: 1\n' + seed);
    assert.equal(run('.gatekit/stage-lock.mjs', 'staged').status, 1);
    git('add', 'GDD.md');
    assert.equal(run('.gatekit/stage-lock.mjs', 'staged').status, 0);
});
