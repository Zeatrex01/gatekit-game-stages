#!/usr/bin/env node
// The owner's list of GateKit games, kept on this machine only: ~/.gatekit/games.json (GATEKIT_HOME overrides the folder).
//   node core/registry.mjs add <game folder>   register a game (install.mjs does this itself)
//   node core/registry.mjs list                refresh and print the list, and write ~/.gatekit/games.html
// The file stores only folder paths. Name, historical stage and last change are read live from each game at list time,
// so the list never goes stale; folders that no longer have .gatekit/ are dropped.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const home = () => process.env.GATEKIT_HOME || path.join(os.homedir(), '.gatekit');
const store = () => path.join(home(), 'games.json');

const load = () => {
    try { return JSON.parse(fs.readFileSync(store(), 'utf8')).games ?? []; } catch { return []; }
};
const save = games => {
    fs.mkdirSync(home(), { recursive: true });
    fs.writeFileSync(store(), `${JSON.stringify({ games }, null, 2)}\n`);
};
const isGame = dir => fs.existsSync(path.join(dir, '.gatekit'));
const same = (a, b) => (process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b);

export function register(folder) {
    const dir = path.resolve(folder);
    const games = load().filter(g => !same(g.path, dir));
    games.push({ path: dir, added: new Date().toISOString().slice(0, 10) });
    save(games);
    return dir;
}

function describe(dir) {
    let stage = '?';
    const gdd = path.join(dir, 'GDD.md');
    if (fs.existsSync(gdd)) {
        const m = fs.readFileSync(gdd, 'utf8').match(/^STAGE:\s*([^|\r\n]*?)\s*(\||$)/m);
        if (m) stage = m[1];
    }
    const files = [gdd, ...fs.readdirSync(path.join(dir, '.gatekit')).map(f => path.join(dir, '.gatekit', f))];
    const touched = Math.max(...files.filter(f => fs.existsSync(f)).map(f => fs.statSync(f).mtimeMs));
    return { name: path.basename(dir), path: dir, stage, touched: new Date(touched).toISOString().slice(0, 10) };
}

export function list() {
    const all = load();
    const kept = all.filter(g => isGame(g.path));
    if (kept.length !== all.length) save(kept);
    const rows = kept.map(g => describe(g.path)).sort((a, b) => b.touched.localeCompare(a.touched));
    return { rows, dropped: all.length - kept.length };
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function writeHtml(rows) {
    const body = rows.map(r => `<tr><td><a href="${esc(pathToFileURL(r.path).href)}">${esc(r.name)}</a></td>` +
        `<td>${esc(r.stage)}</td><td>${esc(r.touched)}</td><td><code>${esc(r.path)}</code></td></tr>`).join('\n');
    const html = `<!DOCTYPE html><meta charset="utf-8"><title>GateKit games</title>
<style>body{font:15px system-ui;margin:2rem}table{border-collapse:collapse}td,th{padding:.4rem .8rem;border-bottom:1px solid #ddd;text-align:left}code{color:#666}</style>
<h1>GateKit games</h1><p>Refreshed ${new Date().toISOString().slice(0, 16).replace('T', ' ')}. Click a name to open its folder.</p>
<table><tr><th>Game</th><th>Historical stage</th><th>Last change</th><th>Folder</th></tr>
${body}
</table>
`;
    fs.mkdirSync(home(), { recursive: true });
    const file = path.join(home(), 'games.html');
    fs.writeFileSync(file, html);
    return file;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const [cmd, arg] = process.argv.slice(2);
    if (cmd === 'add' && arg) {
        if (!isGame(path.resolve(arg))) { console.error(`No .gatekit folder in ${path.resolve(arg)}`); process.exit(2); }
        console.log(`Registered: ${register(arg)}`);
    } else if (cmd === 'list') {
        const { rows, dropped } = list();
        if (rows.length === 0) console.log('No GateKit games registered yet.');
        for (const r of rows) console.log(`${r.name} | ${r.stage} | ${r.touched} | ${r.path}`);
        if (dropped) console.log(`Dropped ${dropped} folder(s) that no longer have GateKit.`);
        console.log(`Page: ${writeHtml(rows)}`);
    } else {
        console.error('Usage: node core/registry.mjs add <game folder> | list');
        process.exit(2);
    }
}
