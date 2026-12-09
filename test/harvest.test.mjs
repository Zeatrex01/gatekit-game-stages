// core/harvest.mjs copies new lesson lines from games into LESSONS.md and never repeats one.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const harvest = path.join(root, 'core', 'harvest.mjs');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gatekit-harvest-'));
const run = (lessons, ...args) => spawnSync(process.execPath, [harvest, ...args],
    { encoding: 'utf8', env: { ...process.env, GATEKIT_LESSONS: lessons } });
const game = (name, files) => {
    const dir = path.join(tmp(), name);
    for (const [file, text] of Object.entries(files)) {
        fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
        fs.writeFileSync(path.join(dir, file), text);
    }
    return dir;
};

test('new lines land under the game, a second run adds nothing', () => {
    const lessons = path.join(tmp(), 'LESSONS.md');
    const a = game('alpha', { '.gatekit/NOTES.md': '# Notes\n\ntext that is no list line\n- 2026-12-08 one\n- 2026-12-08 two\n' });
    let r = run(lessons, a);
    assert.equal(r.status, 0, r.stderr);
    const first = fs.readFileSync(lessons, 'utf8');
    assert.match(first, /## alpha\n\n- 2026-12-08 one\n- 2026-12-08 two\n/);
    assert.doesNotMatch(first, /no list line/);
    r = run(lessons, a);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(fs.readFileSync(lessons, 'utf8'), first);
});

test('the old GATEKIT-NOTES.md is read, a later line joins its game, a line known from another game is skipped', () => {
    const lessons = path.join(tmp(), 'LESSONS.md');
    const a = game('alpha', { 'GATEKIT-NOTES.md': '- shared\n- only alpha\n' });
    const b = game('beta', { '.gatekit/NOTES.md': '- shared\n- only beta\n' });
    assert.equal(run(lessons, a, b).status, 0);
    fs.appendFileSync(path.join(a, 'GATEKIT-NOTES.md'), '- alpha later\n');
    assert.equal(run(lessons, a).status, 0);
    const text = fs.readFileSync(lessons, 'utf8');
    assert.equal(text.match(/- shared/g).length, 1);
    assert.match(text, /## alpha\n\n- shared\n- only alpha\n- alpha later\n\n## beta\n\n- only beta\n/);
});

test('dry run writes nothing', () => {
    const lessons = path.join(tmp(), 'LESSONS.md');
    const a = game('alpha', { '.gatekit/NOTES.md': '- one\n' });
    const r = run(lessons, a, '--dry-run');
    assert.equal(r.status, 0);
    assert.ok(!fs.existsSync(lessons));
});
