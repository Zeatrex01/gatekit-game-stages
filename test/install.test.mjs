// core/install.mjs puts GateKit into a game project and never overwrites what the game owns.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const installer = path.join(root, 'core', 'install.mjs');
const core = fs.readFileSync(path.join(root, 'core', 'CORE.md'), 'utf8');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gatekit-'));
const gkHome = tmp(); // keeps test games out of the real ~/.gatekit list
const env = { ...process.env, GATEKIT_HOME: gkHome };
const run = (...args) => spawnSync(process.execPath, [installer, ...args], { encoding: 'utf8', env });

test('a fresh game gets the core, its two files and a CLAUDE.md that imports the core', () => {
    const game = tmp();
    const result = run(game);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.readFileSync(path.join(game, '.gatekit/CORE.md'), 'utf8'), core);
    assert.match(fs.readFileSync(path.join(game, '.gatekit/DECISIONS.md'), 'utf8'), /## Project rules/);
    assert.ok(fs.existsSync(path.join(game, '.gatekit/LATER.md')));
    for (const f of ['STAGES.md', 'RULES.md', 'stages/0-seed.md', 'stages/5-delivery.md'])
        assert.equal(fs.readFileSync(path.join(game, '.gatekit', f), 'utf8'),
            fs.readFileSync(path.join(root, 'core', f), 'utf8'));
    assert.match(fs.readFileSync(path.join(game, 'GDD.md'), 'utf8'), /^STAGE: 0/);
    assert.equal(fs.readFileSync(path.join(game, 'CLAUDE.md'), 'utf8'), '@.gatekit/CORE.md\n');
    assert.match(core, /STAGE/);
});

test('a second run changes nothing', () => {
    const game = tmp();
    run(game);
    const result = run(game);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /already up to date/);
});

test('existing CLAUDE.md and AGENTS.md keep their text and gain one line; game-owned files are not overwritten', () => {
    const game = tmp();
    fs.writeFileSync(path.join(game, 'CLAUDE.md'), '# My Game\nPC only.');
    fs.writeFileSync(path.join(game, 'AGENTS.md'), '# Agents\n');
    fs.mkdirSync(path.join(game, '.gatekit'));
    fs.writeFileSync(path.join(game, '.gatekit/DECISIONS.md'), 'owner notes\n');
    fs.writeFileSync(path.join(game, 'GDD.md'), 'STAGE: 3 · Slice\n');
    fs.writeFileSync(path.join(game, '.gatekit/CORE.md'), 'old core\n');
    assert.equal(run(game).status, 0);
    assert.equal(fs.readFileSync(path.join(game, 'CLAUDE.md'), 'utf8'), '# My Game\nPC only.\n\n@.gatekit/CORE.md\n');
    assert.match(fs.readFileSync(path.join(game, 'AGENTS.md'), 'utf8'), /^# Agents\n\nRead `\.gatekit\/CORE\.md` first/);
    assert.equal(fs.readFileSync(path.join(game, '.gatekit/DECISIONS.md'), 'utf8'), 'owner notes\n');
    assert.equal(fs.readFileSync(path.join(game, 'GDD.md'), 'utf8'), 'STAGE: 3 · Slice\n');
    assert.equal(fs.readFileSync(path.join(game, '.gatekit/CORE.md'), 'utf8'), core);
});

test('--dry-run writes nothing', () => {
    const game = tmp();
    const result = run(game, '--dry-run');
    assert.equal(result.status, 0);
    assert.match(result.stdout, /dry run/);
    assert.deepEqual(fs.readdirSync(game), []);
});

test('a missing folder fails with one line', () => {
    const result = run(path.join(tmp(), 'nope'));
    assert.equal(result.status, 2);
    assert.match(result.stderr, /No such folder/);
});

test('the installer adds the stage lock hook once and keeps existing settings', () => {
    const game = tmp();
    fs.mkdirSync(path.join(game, '.claude'));
    fs.writeFileSync(path.join(game, '.claude/settings.json'), JSON.stringify({ permissions: { allow: ['Bash(ls)'] } }));
    assert.equal(run(game).status, 0);
    run(game);
    const settings = JSON.parse(fs.readFileSync(path.join(game, '.claude/settings.json'), 'utf8'));
    assert.deepEqual(settings.permissions, { allow: ['Bash(ls)'] });
    assert.equal(settings.hooks.PreToolUse.length, 1);
    assert.match(settings.hooks.PreToolUse[0].hooks[0].command, /\.gatekit\/stage-lock\.mjs/);
    assert.ok(fs.existsSync(path.join(game, '.gatekit/stage-lock.mjs')));
});

test('the stage lock follows the STAGE line and the owner approval line', () => {
    const game = tmp();
    run(game);
    const lock = path.join(game, '.gatekit/stage-lock.mjs');
    const check = file => spawnSync(process.execPath, [lock, 'check', path.join(game, file)],
        { encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: game } }).status;
    const gdd = path.join(game, 'GDD.md');
    assert.equal(check('src/main.js'), 2, 'stage 0 refuses code');
    assert.equal(check('notes.md'), 0, 'markdown stays open');
    fs.writeFileSync(gdd, 'STAGE: 2 · Greybox\n');
    assert.equal(check('src/main.js'), 2, 'stage 2 without approval refuses code');
    fs.writeFileSync(gdd, 'STAGE: 2 · Greybox\n\nApproved: alex 2026-12-01\n');
    assert.equal(check('src/main.js'), 0, 'approved stage 2 allows code');
    assert.equal(check('art/gun.glb'), 2, 'stage 2 refuses models');
    fs.writeFileSync(gdd, 'STAGE: 4 · Dressing\n\nApproved: alex 2026-12-01\n');
    assert.equal(check('art/gun.glb'), 0, 'stage 4 allows models');
    fs.writeFileSync(gdd, 'STAGE: 2 · Greybox\n\nApproved: alex 2026-12-08 (message: "played it, pass")\n');
    assert.equal(check('src/main.js'), 0, 'an approval line with the owner message reference opens the gate');
    fs.writeFileSync(gdd, 'STAGE: 1 · Rules\n');
    assert.equal(check('prototype.html'), 0, 'stage 1 allows the one playable rules file next to GDD.md');
    assert.equal(check('src/prototype.html'), 2, 'stage 1 allows it only next to GDD.md');
    assert.equal(check('src/main.js'), 2, 'stage 1 still refuses other code');
    fs.writeFileSync(gdd, 'STAGE: 0 · Seed\n');
    assert.equal(check('prototype.html'), 2, 'stage 0 refuses the prototype too');
    fs.writeFileSync(gdd, '# no stage line\n');
    assert.equal(check('src/main.js'), 0, 'no STAGE line, no lock');
});

test('the template GDD placeholder line does not count as an approval', () => {
    const game = tmp();
    run(game);
    const gdd = path.join(game, 'GDD.md');
    fs.writeFileSync(gdd, fs.readFileSync(gdd, 'utf8').replace(/^STAGE: 0/m, 'STAGE: 2'));
    const status = spawnSync(process.execPath, [path.join(game, '.gatekit/stage-lock.mjs'), 'check',
        path.join(game, 'src/main.js')], { encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: game } }).status;
    assert.equal(status, 2);
});

test('old planning files point to GDD.md once and keep their text; a game with a build gets the retro note', () => {
    const game = tmp();
    fs.writeFileSync(path.join(game, 'BOARD.md'), '# Board\nNext: roads, taxes\n');
    fs.writeFileSync(path.join(game, 'README.md'), 'My Game\n');
    fs.writeFileSync(path.join(game, 'NOW.md'), '# Now\nSee GDD.md\n');
    fs.mkdirSync(path.join(game, 'game'));
    fs.writeFileSync(path.join(game, 'game/main.js'), '');
    const result = run(game);
    assert.equal(result.status, 0, result.stderr);
    const board = fs.readFileSync(path.join(game, 'BOARD.md'), 'utf8');
    assert.match(board, /^# Board\n\n> Goal and next step: \[GDD\.md\]/);
    assert.match(board, /Next: roads, taxes\n$/);
    assert.match(fs.readFileSync(path.join(game, 'README.md'), 'utf8'), /^> Goal.*\n\nMy Game\n$/);
    assert.equal(fs.readFileSync(path.join(game, 'NOW.md'), 'utf8'), '# Now\nSee GDD.md\n', 'already points');
    assert.match(result.stdout, /already has a build: STAGE = the earliest unapproved gate/);
    assert.match(run(game).stdout, /already up to date/);
});
