// Checks lesson files for structural mistakes the browser would only show as a broken diagram.
// Usage: node tools/validate.mjs [lessonId ...]   (no args = every lesson registered in course.js)
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('..', import.meta.url).pathname;
const html = readFileSync(root + 'index.html', 'utf8');
const scripts = [...html.matchAll(/<script src="(lessons\/[^"]+)"/g)].map(m => m[1]);
const extra = process.argv.slice(2).map(id => `lessons/${id}.js`).filter(f => !scripts.includes(f));

// One shared global scope, like the browser: top-level const clashes between files throw here too.
const ctx = vm.createContext({}); ctx.window = ctx;
for (const f of [...scripts, ...extra]) {
  try { vm.runInContext(readFileSync(root + f, 'utf8'), ctx, { filename: f }); }
  catch (e) { console.error(`✗ ${f}: ${e.message}`); process.exitCode = 1; }
}
const { LESSONS, MODULES } = ctx.window;
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(LESSONS);
const TAGS = ['Setup', 'Problem', 'Solution', 'Recap'];
const CALLOUTS = ['watch', 'key', 'good', 'live'];

for (const id of ids) {
  const L = LESSONS[id], errs = [];
  if (!L) { console.error(`✗ ${id}: not registered (LESSONS['${id}'] missing)`); process.exitCode = 1; continue; }
  for (const k of ['title', 'summary', 'minutes', 'level', 'learn', 'nodes', 'steps']) if (L[k] == null) errs.push(`missing ${k}`);
  if (!MODULES.some(m => m.lessons.some(l => l.id === id))) errs.push('not listed in course.js');
  (L.steps || []).forEach((s, i) => {
    const at = `step ${i + 1}`;
    if (!TAGS.includes(s.tag)) errs.push(`${at}: tag "${s.tag}"`);
    for (const k of ['label', 'title', 'body']) if (!s[k]) errs.push(`${at}: missing ${k}`);
    if ((s.learned ?? 0) > L.learn.length) errs.push(`${at}: learned > learn.length`);
    (s.callouts || []).forEach(c => CALLOUTS.includes(c.type) || errs.push(`${at}: callout type "${c.type}"`));
    const cardIds = (s.cards || []).map(c => c.id).filter(Boolean);
    for (const n of Object.keys(s.nodes || {})) if (!L.nodes[n]) errs.push(`${at}: node "${n}" not in lesson.nodes`);
    for (const e of s.edges || []) for (const end of [e.from, e.to])
      if (!L.nodes[end] && !cardIds.includes(end)) errs.push(`${at}: edge end "${end}" is neither a node nor a card id`);
    const pts = [...Object.entries(s.nodes || {}).map(([n, o]) => ({ ...L.nodes[n], ...o })), ...(s.cards || [])];
    // Diagrams read left to right, like the scenario canvas: an animated edge may not point left
    // unless marked as a deliberate return (`back: true`, e.g. a reply or a loop).
    for (const e of s.edges || []) {
      if (e.back || e.dots === false) continue;
      const pos = n => L.nodes[n] ? { ...L.nodes[n], ...(s.nodes || {})[n] } : (s.cards || []).find(c => c.id === n);
      const a = pos(e.from), b = pos(e.to);
      if (b.x < a.x - 40) errs.push(`${at}: edge ${e.from}→${e.to} runs right-to-left (add back: true if deliberate)`);
    }
    for (const p of pts) if (!(p.x >= 60 && p.x <= 940 && p.y >= 50 && p.y <= 480)) errs.push(`${at}: position ${p.x},${p.y} outside 60–940 × 50–480`);
  });
  if (L.steps?.at(-1)?.tag !== 'Recap') errs.push('last step is not Recap');
  console.log(errs.length ? `✗ ${id}\n  - ${errs.join('\n  - ')}` : `✓ ${id} (${L.steps.length} steps)`);
  if (errs.length) process.exitCode = 1;
}
