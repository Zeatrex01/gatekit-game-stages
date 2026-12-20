import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {reviewFocus} from '../core/stage-lock.mjs';

const core = fileURLToPath(new URL('../core/', import.meta.url));
function fixture(t) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gatekit local '));
    t.after(()=>fs.rmSync(dir, {recursive:true,force:true}));
    const home = path.join(dir,'user space');
    const env = {...process.env, CODEX_HOME:home, GATEKIT_HOME:path.join(dir,'.registry')};
    function run(program, ...args) {
        return spawnSync(process.execPath,[program,...args],{env,encoding:'utf8',cwd:dir});
    }
    const codex = (...args)=>run(path.join(core,'codex.mjs'),...args);
    const project = (...args)=>run(path.join(core,'install.mjs'),dir,...args);
    return {dir,home,run,codex,project};
}
const read = file=>fs.readFileSync(file,'utf8');
const ok = result=>{assert.equal(result.status,0,result.stderr); return result.stdout;};

test('machine setup is explicit, repeatable and scoped to game requests', t=>{
    const {dir,home,codex} = fixture(t);
    const file = path.join(home,'AGENTS.md');
    assert.equal(codex().status,2);
    ok(codex('install','--dry-run'));
    assert.equal(fs.existsSync(home),false);
    assert.equal(codex('status').status,1);
    ok(codex('install'));
    const body = read(file);
    assert.ok(body.includes(JSON.stringify(path.resolve(core))));
    assert.match(body,/Skip unrelated tasks/);
    assert.match(body,/FEEL.md/);
    assert.match(body,/unprompted|voluntary reuse/);
    assert.equal(JSON.parse(ok(codex('status'))).status,'current');
    ok(codex('install'));
    assert.equal(read(file),body);
    assert.equal(fs.existsSync(path.join(dir,'GDD.md')),false);
    ok(codex('remove','--dry-run'));
    assert.equal(read(file),body);
    ok(codex('remove'));
    assert.equal(read(file),'');
    assert.equal(codex('status').status,1);
});
test('preserve personal text, BOM, line endings and active override', t=>{
    const {home,codex} = fixture(t);
    fs.mkdirSync(home);
    const base=path.join(home,'AGENTS.md'), override=path.join(home,'AGENTS.override.md');
    const mine='\uFEFF# Personal\r\nOriginal instructions without trailing newline';
    fs.writeFileSync(base,'base');
    fs.writeFileSync(override,mine);
    ok(codex('install'));
    assert.equal(JSON.parse(ok(codex('status'))).file,override);
    assert.equal(read(base),'base');
    fs.appendFileSync(override,'\r\nLater');
    ok(codex('remove'));
    assert.equal(read(override),mine+'\r\nLater');
});
test('refuse to overwrite edited blocks, ambiguous markers or oversized instructions', t=>{
    const {home,codex}=fixture(t);
    ok(codex('install'));
    const file=path.join(home,'AGENTS.md'), text=read(file);
    for(const edited of [text.replace('FEEL.md','custom'),text+text,'x'.repeat(32768)]){
        fs.writeFileSync(file,edited);
        assert.equal(codex('install').status,2);
        assert.equal(read(file),edited);
    }
});
test('new games get the current prompt and keep stage 0 closed without changing global settings', t=>{
    const {dir,home,project,run}=fixture(t);
    ok(project());
    assert.equal(fs.existsSync(home),false);
    assert.match(read(path.join(dir,'AGENTS.md')),/FEEL.md/);
    const status=JSON.parse(ok(run('.gatekit/stage-lock.mjs','status')));
    assert.equal(status.review,'concept');
    assert.equal(status.focus,reviewFocus(0));
    assert.equal(run('.gatekit/stage-lock.mjs','check','src/play.js').status,2);
    for(const [stage,keyword] of ['concept','constraint','contact','unprompted','depth','settings','automation'].entries()) {
        assert.ok(reviewFocus(stage).includes(keyword));
    }
});
test('upgrade the legacy pointer once without resetting a game or replacing notes', t=>{
    const {dir,project,run}=fixture(t);
    fs.mkdirSync(path.join(dir,'.gatekit'));
    const saved={'GDD.md':'STAGE: 3\nApproved: gate 2 · owner 2026-12-19 (played)\n',
        '.gatekit/NOTES.md':'Keep movement', '.gatekit/DECISIONS.md':'Keep art', '.gatekit/LATER.md':'Later'};
    for(const [f,v] of Object.entries(saved)) fs.writeFileSync(path.join(dir,f),v);
    const file=path.join(dir,'AGENTS.md');
    const prior='Local rules\r\nRead `.gatekit/CORE.md` first: the GateKit core (who decides what, when to push back, the principles).\r\n';
    fs.writeFileSync(file,prior);
    ok(project('--dry-run'));
    assert.equal(read(file),prior);
    ok(project());
    const current=read(file);
    assert.match(current,/^Local rules\r\nRead/);
    assert.equal(current.match(/CORE\.md/g).length,1);
    assert.match(current,/FEEL\.md/);
    ok(project());
    assert.equal(read(file),current);
    for(const [f,v] of Object.entries(saved)) assert.equal(read(path.join(dir,f)),v);
    const status=JSON.parse(ok(run('.gatekit/stage-lock.mjs','status')));
    assert.equal(status.stage,3);
    assert.equal(status.focus,reviewFocus(3));
    assert.deepEqual(status.approved,[2]);
});
test('project instructions reach a nonempty override and preserve both files', t=>{
    const {dir,project}=fixture(t);
    const base=path.join(dir,'AGENTS.md'), override=path.join(dir,'AGENTS.override.md');
    fs.writeFileSync(base,'Project');
    fs.writeFileSync(override,'Keep me');
    ok(project());
    ok(project());
    assert.equal(read(base),'Project');
    assert.match(read(override),/^Keep me\n\nRead/);
    assert.equal(read(override).match(/FEEL\.md/g).length,1);
});
test('a linked instruction file is left alone before either setup writes', t=>{
    const {dir,home,project,codex}=fixture(t);
    fs.mkdirSync(home);
    const original=path.join(dir,'mine.txt');
    fs.writeFileSync(original,'External content');
    fs.linkSync(original,path.join(home,'AGENTS.md'));
    fs.linkSync(original,path.join(dir,'AGENTS.override.md'));
    assert.equal(codex('install').status,2);
    assert.equal(project().status,2);
    assert.equal(fs.existsSync(path.join(dir,'.gatekit')),false);
    assert.equal(read(original),'External content');
});
