#!/usr/bin/env node
// Collects lessons from game projects into GateKit: node core/harvest.mjs <game folder>... [--dry-run]
// Reads each game's .gatekit/NOTES.md (and GATEKIT-NOTES.md, the name used before NOTES.md existed), takes every
// list line ("- ..."), and appends the ones the lessons file (private/LESSONS.md, git-ignored) does not hold yet under a "## <game folder name>" heading.
// A line already in the lessons file, under any game, is skipped, so running it again adds nothing.
// A lesson seen in two games is the signal for a rule change in core/ .
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const games = args.filter(a => !a.startsWith('--'));
const lessonsFile = process.env.GATEKIT_LESSONS || path.join(root, 'private', 'LESSONS.md');
const SOURCES = ['.gatekit/NOTES.md', 'GATEKIT-NOTES.md'];

if (!games.length) {
    console.error('Usage: node core/harvest.mjs <game folder>... [--dry-run]');
    process.exit(2);
}

const HEADER = `# Lessons

Lessons collected from games that use GateKit, by \`node core/harvest.mjs <game folder>\`. One line each, grouped
by game. A lesson seen in two games becomes a change in core/; mark it there with the rule it changed.
`;
const normalise = line => line.replace(/^\s*[-*]\s+/, '').trim();

let lessons = fs.existsSync(lessonsFile) ? fs.readFileSync(lessonsFile, 'utf8') : HEADER;
const known = new Set(lessons.split(/\r?\n/).filter(l => /^\s*[-*]\s+/.test(l)).map(normalise));
let added = 0;

for (const game of games) {
    const dir = path.resolve(game);
    const name = path.basename(dir);
    const fresh = [];
    for (const source of SOURCES) {
        const file = path.join(dir, source);
        if (!fs.existsSync(file)) continue;
        for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
            if (!/^\s*[-*]\s+\S/.test(line)) continue;
            const text = normalise(line);
            if (known.has(text)) continue;
            known.add(text);
            fresh.push(`- ${text}`);
        }
    }
    if (!fresh.length) {
        console.log(`${name}: nothing new`);
        continue;
    }
    const heading = `## ${name}`;
    const lines = lessons.replace(/\s*$/, '\n').split('\n');
    const at = lines.findIndex(l => l.trim() === heading);
    if (at === -1) {
        lessons = `${lessons.replace(/\s*$/, '\n')}\n${heading}\n\n${fresh.join('\n')}\n`;
    } else {
        let end = at + 1;
        while (end < lines.length && !lines[end].startsWith('## ')) end++;
        while (end > at + 1 && lines[end - 1].trim() === '') end--;
        lines.splice(end, 0, ...fresh);
        lessons = lines.join('\n').replace(/\s*$/, '\n');
    }
    added += fresh.length;
    console.log(`${name}: ${fresh.length} new`);
}

if (added && !dryRun) {
    fs.mkdirSync(path.dirname(lessonsFile), { recursive: true });
    fs.writeFileSync(lessonsFile, lessons);
}
console.log(dryRun ? `Dry run: ${added} would be added.` : `${added} added to ${path.relative(process.cwd(), lessonsFile) || lessonsFile}.`);
