import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, readdirSync, writeFileSync, rmSync, existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const core = fileURLToPath(new URL('../core/', import.meta.url));
test('install and upgrade keep feel guidance in sync without changing a game decision', t => {
    const game = mkdtempSync(join(tmpdir(),'gk-feel-'));
    t.after(()=>rmSync(game,{recursive:true,force:true}));
    const install = (...args) => {
        const r=spawnSync(process.execPath,[join(core,'install.mjs'),game,...args],
            {env:{...process.env,GATEKIT_HOME:join(game,'.home')},encoding:'utf8'});
        assert.equal(r.status,0,r.stderr);
    };
    const feel = join(game,'.gatekit/FEEL.md');
    install('--dry-run');
    assert.equal(existsSync(feel),false);
    install();
    assert.match(readFileSync(feel,'utf8'),/Test A/);
    assert.match(readFileSync(feel,'utf8'),/Test B/);
    const gdd = join(game,'GDD.md');
    const saved = readFileSync(gdd,'utf8')+'\nOwner observations stay here.\n';
    writeFileSync(gdd,saved);
    writeFileSync(feel,'older guidance');
    install();
    assert.equal(readFileSync(feel,'utf8'),readFileSync(join(core,'FEEL.md'),'utf8'));
    assert.equal(readFileSync(gdd,'utf8'),saved);
    const dir = join(game,'.gatekit/stages');
    const stages = readdirSync(dir).filter(x=>x.endsWith('.md'));
    assert.equal(stages.length,7);
    for(const f of stages) assert.match(readFileSync(join(dir,f),'utf8'),/FEEL\.md/);
});
