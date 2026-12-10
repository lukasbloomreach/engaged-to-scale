// Lesson player. Routes: #/<lessonId>/<step>. Progress lives in localStorage.
const LESSONS = window.LESSONS, MODULES = window.MODULES;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KEY = 'ets-progress';
const progress = JSON.parse(localStorage.getItem(KEY) || '{}');
const W = 1000, H = 520; // diagram coordinate space

const order = MODULES.flatMap(m => m.lessons.filter(l => l.id && LESSONS[l.id]).map(l => ({ ...l, module: m })));
let paused = false;

function route() {
  const [, id, n] = location.hash.split('/');
  const entry = order.find(l => l.id === id) || order[0];
  const lesson = LESSONS[entry.id];
  const step = Math.min(Math.max(parseInt(n, 10) || 1, 1), lesson.steps.length);
  return { entry, lesson, step };
}

function go(id, step) { location.hash = `#/${id}/${step}`; }

function render() {
  const { entry, lesson, step } = route();
  const s = lesson.steps[step - 1];
  const N = lesson.steps.length;

  const p = progress[entry.id] || (progress[entry.id] = { done: false });
  if (step === N) p.done = true;
  localStorage.setItem(KEY, JSON.stringify(progress));

  renderSidebar(entry.id);

  const mod = entry.module;
  const idx = mod.lessons.indexOf(mod.lessons.find(l => l.id === entry.id)) + 1;
  $('crumb').textContent = `${mod.n}. ${mod.title} / Lesson ${idx} of ${mod.lessons.length}`;
  $('title').textContent = lesson.title;
  document.title = `${lesson.title} · Engaged to Scale`;
  $('pills').innerHTML =
    `<span class="pill">◷ ${lesson.minutes} min</span><span class="pill lvl">${esc(lesson.level)}</span><span class="pill steps">${N} steps</span>` +
    (lesson.verified ? `<span class="pill ok" title="${esc(lesson.verified)}">✓ Verified live</span>` : '');
  $('summary').textContent = lesson.summary;

  $('chips').innerHTML = (s.chips || []).map(c =>
    `<div class="chip ${c.tone || ''}"><span>${esc(c.label)}</span><b>${esc(c.value)}</b></div>`).join('');
  renderDiagram(lesson, s);
  $('legend').innerHTML = (lesson.legend || []).map(([color, label]) =>
    `<span><i style="background:${color}"></i>${esc(label)}</span>`).join('');

  $('step-of').textContent = `Step ${step} of ${N}`;
  $('timeline').innerHTML = lesson.steps.map((t, i) =>
    `<li class="${i + 1 < step ? 'past' : ''} ${i + 1 === step ? 'now' : ''}"><a href="#/${entry.id}/${i + 1}"><span>${i + 1}</span>${esc(t.label)}</a></li>`).join('');

  $('step-num').textContent = `Step ${step} / ${N}`;
  $('tag').textContent = s.tag;
  $('tag').className = `tag ${s.tag.toLowerCase()}`;
  $('step-title').textContent = s.title;
  $('step-body').innerHTML = s.body + callouts(s) + changed(s);

  $('back').disabled = step === 1;
  const nextLesson = order[order.indexOf(entry) + 1];
  $('next').textContent = step < N ? `Next: ${lesson.steps[step].label} →`
    : nextLesson ? `Next lesson: ${nextLesson.title} →` : 'Course end ✓';
  $('next').disabled = step === N && !nextLesson;
  $('back').onclick = () => go(entry.id, step - 1);
  $('next').onclick = () => step < N ? go(entry.id, step + 1) : go(nextLesson.id, 1);

  const learned = s.learned ?? 0;
  $('learn').innerHTML = lesson.learn.map((l, i) =>
    `<li class="${i < learned ? 'got' : ''}">${esc(l)}</li>`).join('');
  setPaused(false);
}

function callouts(s) {
  const names = { watch: 'Watch out', key: 'Key idea', good: 'Good to know', live: 'Verified live' };
  return (s.callouts || []).map(c =>
    `<div class="callout ${c.type}"><span class="ct">${names[c.type]}</span>${c.text}</div>`).join('');
}

function changed(s) {
  if (!s.changed) return '';
  return `<div class="changed"><span class="ct">What changed</span><ul>${s.changed.map(([sign, t]) =>
    `<li class="d${{ '+': 'plus', '-': 'minus', '~': 'tilde' }[sign]}"><span>${sign}</span>${t}</li>`).join('')}</ul></div>`;
}

function renderSidebar(currentId) {
  const total = MODULES.reduce((n, m) => n + m.lessons.length, 0);
  $('lesson-count').textContent = `${total} lessons`;
  $('modules').innerHTML = MODULES.map(m => {
    const done = m.lessons.filter(l => l.id && progress[l.id]?.done).length;
    const open = m.lessons.some(l => l.id === currentId) || m.lessons.some(l => l.id && LESSONS[l.id]);
    return `<details ${open ? 'open' : ''}><summary><i style="background:${m.color}"></i><span>${m.n}. ${esc(m.title)}</span><em>${done}/${m.lessons.length}</em></summary><ul>` +
      m.lessons.map(l => l.id && LESSONS[l.id]
        ? `<li class="${l.id === currentId ? 'cur' : ''} ${progress[l.id]?.done ? 'done' : ''}"><a href="#/${l.id}/1">${esc(l.title)}</a></li>`
        : `<li class="soon">${esc(l.title)}<small>soon</small></li>`).join('') + '</ul></details>';
  }).join('');
  const doneAll = Object.values(progress).filter(p => p.done).length;
  $('progress').textContent = `${doneAll} / ${total}`;
}

// --- Diagram: SVG for edges and moving dots, absolutely positioned HTML for nodes and cards.
function renderDiagram(lesson, s) {
  const nodes = lesson.nodes;
  const pos = id => nodes[id] ? { ...nodes[id], ...(s.nodes || {})[id] } : (s.cards || []).find(c => c.id === id);
  const edges = (s.edges || []).map((e, i) => {
    const a = pos(e.from), b = pos(e.to);
    const [mx, my] = e.ctrl || [(a.x + b.x) / 2 + (e.bend || 0), (a.y + b.y) / 2 - (e.bend || 0) / 2];
    const d = `M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`;
    const color = e.color || '#b07a2a';
    const dots = e.dots === false ? '' : [0, 0.5, 1].map(k =>
      `<circle r="6" fill="${color}" stroke="#fff" stroke-width="2"><animateMotion dur="${e.dur || 1.8}s" begin="-${k * (e.dur || 1.8) / 3}s" repeatCount="indefinite" path="${d}"/></circle>`).join('');
    const label = e.label ? `<text x="${(a.x + 2 * mx + b.x) / 4}" y="${(a.y + 2 * my + b.y) / 4 - 10}" class="elabel">${esc(e.label)}</text>` : '';
    return `<path d="${d}" class="edge ${e.dashed ? 'dashed' : ''}" stroke="${color}"/>${dots}${label}`;
  }).join('');

  const nodeHtml = Object.entries(s.nodes || {}).map(([id, o]) => {
    const n = { ...nodes[id], ...o };
    return `<div data-id="${id}" class="node ${n.kind || ''} ${n.tone || ''}" style="left:${n.x / W * 100}%;top:${n.y / H * 100}%">
      ${n.badge ? `<span class="badge ${n.badgeTone || ''}">${esc(n.badge)}</span>` : ''}
      <div class="icon">${n.icon || ''}</div><div class="nlabel">${esc(n.label)}</div>
      ${n.sub ? `<div class="nsub">${n.sub}</div>` : ''}</div>`;
  }).join('');

  const cardHtml = (s.cards || []).map(c => `<div data-id="${c.id || ''}" class="card ${c.tone || ''}" style="left:${c.x / W * 100}%;top:${c.y / H * 100}%;width:${(c.w || 300) / W * 100}%">
      <div class="ctitle">${esc(c.title)}</div>
      ${c.code ? `<pre>${highlight(c.code)}</pre>` : ''}
      ${c.lines ? `<ul>${c.lines.map(l => `<li>${l}</li>`).join('')}</ul>` : ''}</div>`).join('');

  $('diagram').innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${edges}</svg>${nodeHtml}${cardHtml}`;
  fit(s.edges || []);
}

// Shrink boxes (not positions) until none overflow the diagram or overlap each other.
// Uses offset* so the pop-in transform doesn't skew the measurement.
function fit(edges = []) {
  const d = $('diagram');
  const boxes = () => [...d.querySelectorAll('.node, .card')].map(e => ({ id: e.dataset.id,
    l: e.offsetLeft - e.offsetWidth / 2, t: e.offsetTop - e.offsetHeight / 2,
    r: e.offsetLeft + e.offsetWidth / 2, b: e.offsetTop + e.offsetHeight / 2,
  }));
  const bad = () => {
    const bs = boxes(), W = d.clientWidth, H = d.clientHeight;
    if (bs.some(b => b.l < 0 || b.r > W || b.t < 10 || b.b > H)) return true;
    return bs.some((a, i) => bs.slice(i + 1).some(b =>
      Math.min(a.r, b.r) - Math.max(a.l, b.l) > 4 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 4)) ||
      // Connected boxes need room for the arrow between them.
      edges.some(e => {
        const a = bs.find(b => b.id === e.from), b = bs.find(b => b.id === e.to);
        return a && b && Math.max(b.l - a.r, a.l - b.r, b.t - a.b, a.t - b.b) < W * 0.03;
      });
  };
  let f = 1;
  d.style.setProperty('--fit', f);
  while (f > 0.75 && bad()) d.style.setProperty('--fit', f = +(f * 0.92).toFixed(3));
  // Still sticking out (wide node at an edge, tall code card): push it back inside.
  for (const e of d.querySelectorAll('.node, .card')) {
    const hw = e.offsetWidth / 2, hh = e.offsetHeight / 2;
    const x = Math.min(Math.max(e.offsetLeft, hw), d.clientWidth - hw);
    const y = Math.min(Math.max(e.offsetTop, hh + 10), d.clientHeight - hh);
    if (x !== e.offsetLeft) e.style.left = x + 'px';
    if (y !== e.offsetTop) e.style.top = y + 'px';
  }
}

// Minimal Jinja highlighting: delimiters and strings.
function highlight(code) {
  return esc(code)
    .replace(/(\{\{|\}\}|\{%|%\})/g, '<span class="jd">$1</span>')
    .replace(/(&quot;[^&]*?&quot;)/g, '<span class="js">$1</span>');
}

function setPaused(v) {
  paused = v;
  const svg = document.querySelector('#diagram svg');
  if (svg) v ? svg.pauseAnimations() : svg.unpauseAnimations();
  $('pause').textContent = v ? '▶ Play' : '❚❚ Pause';
}

$('replay').onclick = render;
$('pause').onclick = () => setPaused(!paused);
document.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea')) return;
  if (e.key === 'ArrowRight' && !$('next').disabled) $('next').click();
  else if (e.key === 'ArrowLeft' && !$('back').disabled) $('back').click();
  else if (e.key === 'r' || e.key === 'R') render();
  else if (e.key === ' ') { e.preventDefault(); setPaused(!paused); }
});
window.addEventListener('hashchange', render);
window.addEventListener('resize', render);
render();
