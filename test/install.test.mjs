// core/install.mjs puts GateKit into a game project and never overwrites what the game owns.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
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
    for (const f of ['STAGES.md', 'RULES.md', 'stages/0-seed.md', 'stages/5-delivery.md', 'stages/6-release.md'])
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

test('upgrading a legacy game past discovery preserves its original approval rules', () => {
    const game = tmp();
    fs.writeFileSync(path.join(game, 'GDD.md'), 'STAGE: 2 · Greybox\n');
    run(game);
    const lock = path.join(game, '.gatekit/stage-lock.mjs');
    const check = file => spawnSync(process.execPath, [lock, 'check', path.join(game, file)],
        { encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: game } }).status;
    const gdd = path.join(game, 'GDD.md');
    assert.equal(check('src/main.js'), 2, 'stage 2 needs approval');
    assert.equal(check('notes.md'), 0, 'markdown stays open');
    assert.equal(check('.gatekit/stage-lock.mjs'), 0, "GateKit's own files stay open");
    fs.writeFileSync(gdd, 'STAGE: 2 · Greybox\n');
    assert.equal(check('src/main.js'), 2, 'stage 2 without approval refuses code');
    fs.writeFileSync(gdd, 'STAGE: 2 · Greybox\n\nApproved: gate 1 · alex 2026-12-01 ("go")\n');
    assert.equal(check('src/main.js'), 0, 'stage 2 with gate 1 approved allows code');
    assert.equal(check('art/gun.glb'), 2, 'stage 2 refuses models');
    fs.writeFileSync(gdd, 'STAGE: 3 · Slice\n\nApproved: gate 1 · alex 2026-12-01 ("go")\n');
    assert.equal(check('src/main.js'), 2, 'stage 3 needs gate 2, an older approval is not enough');
    fs.writeFileSync(gdd, 'STAGE: 4 · Dressing\n\nApproved: gate 3 · alex 2026-12-05 ("keep all three")\n');
    assert.equal(check('art/gun.glb'), 0, 'stage 4 with gate 3 approved allows models');
    fs.writeFileSync(gdd, 'STAGE: 2 · Greybox\n\nApproved: alex 2026-12-08 (message: "played it, pass")\n');
    assert.equal(check('src/main.js'), 0, 'an old line without "gate" still counts as gate 1');
    fs.writeFileSync(gdd, 'STAGE: 3 · Slice\n\nApproved: alex 2026-12-08 (message: "played it, pass")\n');
    assert.equal(check('src/main.js'), 2, 'an old line does not open stage 3');
    fs.writeFileSync(gdd, 'STAGE: 1 · Rules\n');
    assert.equal(check('prototype.html'), 2, 'stage 1 prototype waits for gate 0');
    fs.writeFileSync(gdd, 'STAGE: 1 · Rules\n\nApproved: gate 0 · alex 2026-12-01 ("yes, we want this")\n');
    assert.equal(check('prototype.html'), 0, 'stage 1 allows the one playable rules file next to GDD.md');
    assert.equal(check('src/prototype.html'), 2, 'stage 1 allows it only next to GDD.md');
    assert.equal(check('src/main.js'), 2, 'stage 1 still refuses other code');
    fs.writeFileSync(gdd, 'STAGE: 0 · Seed\n');
    assert.equal(check('prototype.html'), 2, 'stage 0 refuses the prototype too');
    fs.writeFileSync(gdd, '# no stage line\n');
    assert.equal(check('src/main.js'), 0, 'no STAGE line, no lock');
});

test('the stage lock reads shell commands', async () => {
    const game = tmp();
    run(game);
    const { checkCommand } = await import(pathToFileURL(path.join(game, '.gatekit/stage-lock.mjs')).href);
    assert.ok(checkCommand('echo "x" > src/main.js', game, game), 'a redirect into code at stage 0 is refused');
    assert.ok(checkCommand('cp ../other/main.gd game/main.gd', game, game), 'a copy into code is refused');
    assert.ok(checkCommand('Set-Content -Path src/a.ts -Value 1', game, game), 'a PowerShell write is refused');
    assert.equal(checkCommand('node src/main.js', game, game), null, 'running code is not writing it');
    assert.equal(checkCommand('echo hi > notes.md', game, game), null, 'markdown stays open');
});

test('the installer adds the commit lock to a git game and it refuses a forbidden commit', () => {
    const game = tmp();
    const git = (...a) => spawnSync('git', a, { cwd: game, encoding: 'utf8' });
    git('init', '-q');
    git('config', 'user.email', 't@t');
    git('config', 'user.name', 't');
    assert.equal(run(game).status, 0);
    assert.match(fs.readFileSync(path.join(game, '.git/hooks/pre-commit'), 'utf8'), /stage-lock\.mjs staged/);
    fs.mkdirSync(path.join(game, 'src'));
    fs.writeFileSync(path.join(game, 'src/main.js'), '1');
    git('add', '-A');
    const refused = git('commit', '-q', '-m', 'early code');
    assert.notEqual(refused.status, 0);
    assert.match(refused.stderr, /stage lock refused this commit/);
    git('rm', '-q', '--cached', 'src/main.js');
    assert.equal(git('commit', '-q', '-m', 'rules only').status, 0);
});

test('an older install gets Bash added to its lock hook', () => {
    const game = tmp();
    run(game);
    const file = path.join(game, '.claude/settings.json');
    const settings = JSON.parse(fs.readFileSync(file, 'utf8'));
    settings.hooks.PreToolUse[0].matcher = 'Edit|Write|MultiEdit|NotebookEdit';
    fs.writeFileSync(file, JSON.stringify(settings));
    run(game);
    assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).hooks.PreToolUse[0].matcher,
        'Edit|Write|MultiEdit|NotebookEdit|Bash');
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
