// Optional user-wide routing. Never invoked by the game installer.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const core = path.dirname(fileURLToPath(import.meta.url));
const home = path.resolve(process.env.CODEX_HOME || path.join(os.homedir(), '.codex'));
const start = '<!-- GateKit games begin ';
const end = '<!-- GateKit games end -->';
const hash = s => createHash('sha256').update(s).digest('hex');

function read(file) {
    const stat = fs.lstatSync(file, {throwIfNoEntry:false});
    if (!stat) return null;
    if (!stat.isFile() || stat.nlink > 1) throw Error('Expected a regular file without links at ' + file);
    const data = fs.readFileSync(file);
    const text = data.toString('utf8');
    if (!data.equals(Buffer.from(text)) || text.includes('\0')) throw Error('Expected UTF-8 at ' + file);
    return text;
}

function block(eol) {
    if (/[\r\n]/.test(core)) throw Error('Use a checkout path without line breaks.');
    const lines = [
        '## GateKit for game work only',
        'For game pitches, development, ports, fixes and play reviews, apply the relevant work area. Skip unrelated tasks.',
        'Use the current GateKit guide at ' + JSON.stringify(core) + ': CORE.md selects work, PRODUCTION.md provides techniques and adjacent-effects checks, FEEL.md covers play. Respect the project’s existing scope, creative decisions and notes. Historical stage records are not permissions.',
        'Apply technical choices before authoring, test the changed feature and affected consumers in real play, and preserve approved look, choices and working behavior. Keep review-only work read-only; separate observed play, automation and untested claims. Do not install into projects or publish game material without authorization.'
    ].join(eol) + eol;
    return start + hash(lines) + ' -->' + eol + lines + end + eol;
}

function split(text) {
    if (!text.includes(start) && !text.includes(end)) return ['', text];
    // Own only a verified prefix after the optional BOM. Never consume personal edits.
    const first = text.indexOf('\n');
    const last = text.indexOf(end);
    const body = text.slice(first + 1, last);
    const tail = text.slice(last + end.length);
    if (!text.startsWith(start) || last <= first || !/^\r?\n/.test(tail) ||
        text.slice(0, first).trimEnd() !== start + hash(body) + ' -->' ||
        text.indexOf(start, 1) !== -1 || tail.includes(end)) {
        throw Error('Ambiguous or edited GateKit block. Inspect it manually. Nothing changed.');
    }
    const rest = tail.replace(/^\r?\n/, '');
    return [text.slice(0, text.length - rest.length), rest];
}

function run() {
    const [action, ...flags] = process.argv.slice(2);
    if (!['install','remove','status'].includes(action) || flags.some(x=>x!=='--dry-run')) {
        throw Error('Usage: node core/codex.mjs install|status|remove [--dry-run]');
    }
    const override = path.join(home,'AGENTS.override.md');
    const normal = path.join(home,'AGENTS.md');
    const file = read(override)?.trim() ? override : normal;
    const old = read(file);
    const bom = old?.startsWith('\uFEFF') ? '\uFEFF' : '';
    const [current, rest] = split((old ?? '').slice(bom.length));
    const expected = block(old?.includes('\r\n') ? '\r\n' : '\n');
    if (action !== 'remove') {
        for (const name of ['CORE.md','PRODUCTION.md','FEEL.md']) {
            fs.accessSync(path.join(core, name), fs.constants.R_OK);
        }
    }
    const status = current === expected ? 'current' : current ? 'different' : 'absent';
    if (action === 'status') {
        console.log(JSON.stringify({file, status, core}));
        if (status !== 'current') process.exitCode = 1;
        return;
    }
    const text = bom + (action === 'install' ? expected : '') + rest;
    if (text === (old ?? '')) return console.log('Already up to date: ' + file);
    if (action === 'install' && Buffer.byteLength(text) > 32768) {
        throw Error('Would exceed the default Codex instructions budget. Use project installation instead.');
    }
    if (flags.includes('--dry-run')) {
        console.log('Dry run: ' + action + ' in ' + file);
        if (action === 'install') console.log(expected);
        return;
    }
    fs.mkdirSync(home, {recursive:true});
    const temp = file + '.' + randomUUID() + '.tmp';
    fs.writeFileSync(temp, text, {flag:'wx', mode:0o600});
    try {
        if (old !== null) fs.chmodSync(temp, fs.statSync(file).mode & 0o777);
        if (read(file) !== old) throw Error('Instructions changed during setup. Retry.');
        fs.renameSync(temp, file);
    } finally {
        fs.rmSync(temp, {force:true});
    }
    console.log('GateKit ' + action + ' complete: ' + file + '. Start a new Codex session.');
}

try { run(); } catch (error) { console.error(error.message); process.exitCode = 2; }
