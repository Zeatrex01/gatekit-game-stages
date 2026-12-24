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
    assert.equal(fs.existsSync(path.join(game,'GDD.md')),false);
    assert.equal(fs.readFileSync(path.join(game, 'CLAUDE.md'), 'utf8'), '@.gatekit/CORE.md\n');
    assert.match(core, /No mandatory STAGE/);
    assert.ok(fs.existsSync(path.join(game,'.gatekit/PRODUCTION.md')));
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

test('fresh install adds neither hooks nor planning pointers', () => {
    const game = tmp();
    fs.writeFileSync(path.join(game,'README.md'),'Owner text');
    fs.mkdirSync(path.join(game,'.claude'));
    const settings = path.join(game,'.claude/settings.json');
    const value = JSON.stringify({permissions:{deny:['Bash(example)']},hooks:{PreToolUse:[{matcher:'Bash',hooks:[{type:'command',command:'security-check'}]}]}});
    fs.writeFileSync(settings,value);
    spawnSync('git',['init','-q'],{cwd:game});
    assert.equal(run(game).status,0);
    assert.equal(fs.readFileSync(settings,'utf8'),value);
    assert.equal(fs.readFileSync(path.join(game,'README.md'),'utf8'),'Owner text');
    assert.equal(fs.existsSync(path.join(game,'.git/hooks/pre-commit')),false);
    assert.equal(fs.existsSync(path.join(game,'GDD.md')),false);
});
test('legacy refresh preserves records, hooks, permissions and old kit files', () => {
    const game=tmp(), git=(...args)=>spawnSync('git',args,{cwd:game,encoding:'utf8'});
    git('init','-q');git('config','user.name','test');git('config','user.email','test@example.invalid');
    fs.mkdirSync(path.join(game,'.gatekit'));fs.mkdirSync(path.join(game,'.claude'));
    const old='old gate file';
    fs.writeFileSync(path.join(game,'.gatekit/stage-lock.mjs'),old);
    fs.writeFileSync(path.join(game,'GDD.md'),'STAGE: 1\nold choice\n');
    fs.writeFileSync(path.join(game,'.gatekit/NOTES.md'),'keep existing lessons');
    const settings=JSON.stringify({permissions:{deny:['Bash(example)']},hooks:{PreToolUse:[{matcher:'Edit',hooks:[{type:'command',command:'node .gatekit/stage-lock.mjs hook'}]},{matcher:'Bash',hooks:[{type:'command',command:'security-check'}]}]}});
    fs.writeFileSync(path.join(game,'.claude/settings.json'),settings);
    const hook='#!/bin/sh\nnode .gatekit/stage-lock.mjs staged\n';
    fs.writeFileSync(path.join(game,'.git/hooks/pre-commit'),hook,{mode:0o755});
    const result=run(game);assert.equal(result.status,0,result.stderr);
    assert.equal(fs.readFileSync(path.join(game,'GDD.md'),'utf8'),'STAGE: 1\nold choice\n');
    assert.equal(fs.readFileSync(path.join(game,'.gatekit/NOTES.md'),'utf8'),'keep existing lessons');
    assert.equal(fs.readFileSync(path.join(game,'.claude/settings.json'),'utf8'),settings);
    assert.equal(fs.readFileSync(path.join(game,'.git/hooks/pre-commit'),'utf8'),hook);
    const history=fs.readdirSync(path.join(game,'.gatekit/history'));
    assert.ok(history.some(h=>fs.existsSync(path.join(game,'.gatekit/history',h,'stage-lock.mjs'))&&fs.readFileSync(path.join(game,'.gatekit/history',h,'stage-lock.mjs'),'utf8')===old));
    fs.writeFileSync(path.join(game,'scene.js'),'export const scene = 1;');
    git('add','-A');assert.equal(git('commit','-qm','existing game repair').status,0);
    const lock=path.join(game,'.gatekit/stage-lock.mjs');
    assert.equal(spawnSync(process.execPath,[lock,'hook'],{input:JSON.stringify({tool_input:{file_path:'scene.js'}})}).status,0);
    assert.match(run(game).stdout,/already up to date/);
});
test('linked kit paths cannot write outside the project, including when an earlier file was planned', () => {
    const game=tmp(), other=tmp();
    fs.mkdirSync(path.join(game,'.gatekit'));
    const original=path.join(other,'rules');
    fs.writeFileSync(original,'external');
    fs.symlinkSync(original,path.join(game,'.gatekit/RULES.md'));
    assert.notEqual(run(game).status,0);
    assert.equal(fs.readFileSync(original,'utf8'),'external');
    assert.equal(fs.existsSync(path.join(game,'.gatekit/CORE.md')),false);
});

test('multiple exact historical pointers collapse to one current pointer without other edits', () => {
    const game = tmp();
    const prior = [
        '# Local notes',
        'Read `.gatekit/CORE.md` first: it holds the rules of this project.',
        'Keep this sentence',
        'Read `.gatekit/CORE.md` first: the GateKit core (who decides what, when to push back, the principles).',
        ''
    ].join('\r\n');
    fs.writeFileSync(path.join(game,'AGENTS.md'),prior);
    assert.equal(run(game).status,0);
    const updated=fs.readFileSync(path.join(game,'AGENTS.md'),'utf8');
    assert.equal(updated.match(/\.gatekit\/CORE\.md/g).length,1);
    assert.match(updated,/^# Local notes\r\nRead/);
    assert.match(updated,/Keep this sentence\r\n$/);
    assert.match(run(game).stdout,/already up to date/);
});
