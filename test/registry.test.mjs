// core/registry.mjs keeps the owner's local list of GateKit games; install.mjs adds to it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gatekit-'));
const node = (env, ...args) => spawnSync(process.execPath, args, { encoding: 'utf8', env: { ...process.env, ...env } });

test('install registers the game; list shows its stage, writes the page and drops removed games', () => {
    const home = tmp();
    const env = { GATEKIT_HOME: home };
    const game = tmp();
    const gone = tmp();
    assert.equal(node(env, path.join(root, 'core/install.mjs'), game, '--dry-run').status, 0);
    assert.ok(!fs.existsSync(path.join(home, 'games.json')), 'a dry run registers nothing');
    assert.equal(node(env, path.join(root, 'core/install.mjs'), game).status, 0);
    assert.equal(node(env, path.join(root, 'core/install.mjs'), gone).status, 0);
    assert.equal(node(env, path.join(root, 'core/install.mjs'), game).status, 0);
    assert.equal(JSON.parse(fs.readFileSync(path.join(home, 'games.json'), 'utf8')).games.length, 2, 'no duplicates');

    fs.rmSync(path.join(gone, '.gatekit'), { recursive: true });
    fs.writeFileSync(path.join(game,'GDD.md'),'STAGE: 0 · Seed\n');
    const out = node(env, path.join(root, 'core/registry.mjs'), 'list');
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, new RegExp(`${path.basename(game)} \\| 0 · Seed \\|`));
    assert.match(out.stdout, /Dropped 1 folder/);
    assert.doesNotMatch(out.stdout, new RegExp(path.basename(gone)));
    assert.match(fs.readFileSync(path.join(home, 'games.html'), 'utf8'), /0 · Seed/);
});

test('add refuses a folder without GateKit', () => {
    const result = node({ GATEKIT_HOME: tmp() }, path.join(root, 'core/registry.mjs'), 'add', tmp());
    assert.equal(result.status, 2);
});
