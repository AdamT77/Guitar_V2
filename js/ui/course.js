// Course tab UI
import { kPhases, allLessons } from '../data/lessons.js';
import { Progress } from '../logic/progress.js';
import { drawChord, drawScale } from './draw.js';
import { getVoicing } from '../data/chords.js';
import { scaleFretboard } from '../data/music.js';
import { mountStylesExplorer } from './panels/stylesExplorer.js';

const state = { phaseIdx: 0, sectionIdx: 0, lessonIdx: 0, openPhase: 0, openSection: -1 };

export function initCourse() {
  _buildSidebar();
  _navigate(0, 0, 0);
  _initMobileDrawer();
}

function _initMobileDrawer() {
  const btn      = document.getElementById('course-nav-btn');
  const backdrop = document.getElementById('course-backdrop');
  const sidebar  = document.getElementById('course-sidebar');
  const openDrawer  = () => { sidebar.classList.add('open'); backdrop.classList.add('open'); };
  const closeDrawer = () => { sidebar.classList.remove('open'); backdrop.classList.remove('open'); };
  btn?.addEventListener('click', openDrawer);
  backdrop?.addEventListener('click', closeDrawer);
  // Expose so lesson clicks can close the drawer
  _closeDrawer = closeDrawer;
}

let _closeDrawer = () => {};

// ── Sidebar ───────────────────────────────────────────────────────
function _buildSidebar() {
  const sb = document.getElementById('course-sidebar');
  let html = '<div class="sidebar-header">COURSE</div>';

  kPhases.forEach((ph, pi) => {
    const totalLessons = ph.sections.reduce((s, sec) => s + sec.lessons.length, 0);
    html += `<div class="phase-group" data-pi="${pi}">
      <button class="phase-header" data-pi="${pi}">
        <svg class="phase-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9,18 15,12 9,6"/></svg>
        <span>${ph.label}</span>
        <span class="phase-count" id="phase-count-${pi}">0/${totalLessons}</span>
      </button>
      <div class="phase-body" id="phase-body-${pi}" style="display:none">`;

    ph.sections.forEach((sec, si) => {
      html += `<div class="section-group">
        <button class="section-header" data-pi="${pi}" data-si="${si}">
          <svg class="section-chevron" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9,18 15,12 9,6"/></svg>
          ${sec.name}
        </button>
        <div class="lesson-list" id="sec-body-${pi}-${si}" style="display:none">`;

      sec.lessons.forEach((l, li) => {
        html += `<div class="lesson-item" data-pi="${pi}" data-si="${si}" data-li="${li}" id="litem-${l.id}">
          <div class="lesson-check ${Progress.isDone(l.id)?'done':''}" id="lcheck-${l.id}"></div>
          <span class="lesson-title-text">${l.title}</span>
        </div>`;
      });
      html += `</div></div>`;
    });
    html += `</div></div>`;
  });

  // Add Styles Explorer entry at the bottom of the sidebar
  html += `<button class="styles-explorer-btn" id="styles-explorer-sidebar-btn">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <path d="M9 18V5l12-2v13"/>
      <circle cx="6" cy="18" r="3"/>
      <circle cx="18" cy="16" r="3"/>
    </svg>
    Guitar Styles Explorer
  </button>`;

  sb.innerHTML = html;
  _updatePhaseCounts();

  // Styles Explorer button
  sb.querySelector('#styles-explorer-sidebar-btn')?.addEventListener('click', () => {
    _showStylesExplorer();
    _closeDrawer();
  });

  // Events
  sb.querySelectorAll('.phase-header').forEach(btn => {
    btn.addEventListener('click', () => {
      const pi = +btn.dataset.pi;
      const body = document.getElementById(`phase-body-${pi}`);
      const isOpen = body.style.display !== 'none';
      body.style.display = isOpen ? 'none' : 'block';
      btn.classList.toggle('open', !isOpen);
      state.openPhase = isOpen ? -1 : pi;
    });
  });

  sb.querySelectorAll('.section-header').forEach(btn => {
    btn.addEventListener('click', () => {
      const pi = +btn.dataset.pi, si = +btn.dataset.si;
      const body = document.getElementById(`sec-body-${pi}-${si}`);
      const isOpen = body.style.display !== 'none';
      body.style.display = isOpen ? 'none' : 'block';
      btn.classList.toggle('open', !isOpen);
    });
  });

  sb.querySelectorAll('.lesson-item').forEach(item => {
    item.addEventListener('click', () => {
      _navigate(+item.dataset.pi, +item.dataset.si, +item.dataset.li);
      _closeDrawer();
    });
  });
}

function _showStylesExplorer() {
  // Mark styles-explorer button as active
  document.querySelectorAll('.lesson-item').forEach(i => i.classList.remove('active'));
  document.getElementById('styles-explorer-sidebar-btn')?.classList.add('active');

  // Mount the styles explorer into the course content area
  mountStylesExplorer(document.getElementById('course-content'));
}

function _updatePhaseCounts() {
  kPhases.forEach((ph, pi) => {
    const done = ph.sections.flatMap(s => s.lessons).filter(l => Progress.isDone(l.id)).length;
    const total = ph.sections.flatMap(s => s.lessons).length;
    const el = document.getElementById(`phase-count-${pi}`);
    if (el) el.textContent = `${done}/${total}`;
  });
}

// ── Navigation ────────────────────────────────────────────────────
function _navigate(pi, si, li) {
  state.phaseIdx = pi; state.sectionIdx = si; state.lessonIdx = li;

  // Highlight active item, deactivate styles explorer
  document.querySelectorAll('.lesson-item').forEach(i => i.classList.remove('active'));
  document.getElementById('styles-explorer-sidebar-btn')?.classList.remove('active');
  const lesson = kPhases[pi].sections[si].lessons[li];
  document.getElementById(`litem-${lesson.id}`)?.classList.add('active');

  // Expand active phase/section
  const phBody = document.getElementById(`phase-body-${pi}`);
  if (phBody && phBody.style.display === 'none') {
    phBody.style.display = 'block';
    document.querySelector(`.phase-header[data-pi="${pi}"]`)?.classList.add('open');
  }
  const secBody = document.getElementById(`sec-body-${pi}-${si}`);
  if (secBody && secBody.style.display === 'none') {
    secBody.style.display = 'block';
    document.querySelector(`.section-header[data-pi="${pi}"][data-si="${si}"]`)?.classList.add('open');
  }

  _renderLesson(lesson, pi, si, li);
}

// ── Lesson renderer ───────────────────────────────────────────────
function _renderLesson(lesson, pi, si, li) {
  const content = document.getElementById('course-content');
  const isDone = Progress.isDone(lesson.id);

  // Flatten for prev/next
  const flat = kPhases.flatMap((ph, pii) =>
    ph.sections.flatMap((sec, sii) =>
      sec.lessons.map((l, lii) => ({ l, pi: pii, si: sii, li: lii }))
    )
  );
  const fi = flat.findIndex(x => x.l.id === lesson.id);

  // Dots for this section
  const section = kPhases[pi].sections[si];
  const dots = section.lessons.map((l, i) => {
    const cls = i === li ? 'current' : (Progress.isDone(l.id) ? 'done' : '');
    return `<div class="lesson-dot ${cls}"></div>`;
  }).join('');

  content.innerHTML = `
    <div class="lesson-eyebrow">${lesson.eyebrow}</div>
    <h1 class="lesson-h1">${lesson.title}</h1>
    <div class="lesson-divider"></div>
    <div class="lesson-body" id="lesson-body-content"></div>
    ${lesson.takeaways?.length ? `<div class="takeaways">
      <div class="takeaways-title">Key Takeaways</div>
      ${lesson.takeaways.map(t => `<div class="takeaway-item">${t}</div>`).join('')}
    </div>` : ''}
    <button class="mark-done-btn ${isDone?'done':''}" id="mark-done-btn">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        ${isDone ? '<path d="M20 6L9 17l-5-5"/>' : '<circle cx="12" cy="12" r="10"/>'}
      </svg>
      ${isDone ? 'Completed' : 'Mark complete'}
    </button>
    <div class="lesson-nav">
      <button class="btn" id="prev-btn" ${fi === 0 ? 'disabled' : ''}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15,18 9,12 15,6"/></svg>
        Prev
      </button>
      <div class="lesson-dots">${dots}</div>
      <button class="btn" id="next-btn" ${fi === flat.length - 1 ? 'disabled' : ''}>
        Next
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9,18 15,12 9,6"/></svg>
      </button>
    </div>`;

  _renderBody(lesson.body, document.getElementById('lesson-body-content'));

  document.getElementById('mark-done-btn').addEventListener('click', function() {
    Progress.toggleDone(lesson.id);
    const done = Progress.isDone(lesson.id);
    this.className = `mark-done-btn ${done?'done':''}`;
    this.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">${done?'<path d="M20 6L9 17l-5-5"/>':'<circle cx="12" cy="12" r="10"/>'}</svg>${done?'Completed':'Mark complete'}`;
    document.getElementById(`lcheck-${lesson.id}`)?.classList.toggle('done', done);
    _updatePhaseCounts();
  });

  document.getElementById('prev-btn')?.addEventListener('click', () => {
    if (fi > 0) { const x = flat[fi-1]; _navigate(x.pi, x.si, x.li); }
  });
  document.getElementById('next-btn')?.addEventListener('click', () => {
    if (fi < flat.length-1) { const x = flat[fi+1]; _navigate(x.pi, x.si, x.li); }
  });

  content.scrollTop = 0;
}

// ── Body token parser ─────────────────────────────────────────────
function _renderBody(html, container) {
  // Pull out [[tab:...]] with placeholder
  const tabMap = {};
  let tabIdx = 0;
  let processed = html.replace(/\[\[tab:([\s\S]*?)\]\]/g, (_, c) => {
    const key = `__TAB_${tabIdx++}__`;
    tabMap[key] = c;
    return key;
  });

  // Split on [[scale:R:T]] and [[chord:R:T]]
  const tokenRe = /\[\[(scale|chord):([^:]+):([^\]]+)\]\]/g;
  const parts = [];
  let last = 0, m;
  while ((m = tokenRe.exec(processed)) !== null) {
    if (m.index > last) parts.push({ type: 'html', content: processed.slice(last, m.index) });
    parts.push({ type: m[1], root: m[2].trim(), scale: m[3].trim() });
    last = m.index + m[0].length;
  }
  if (last < processed.length) parts.push({ type: 'html', content: processed.slice(last) });

  container.innerHTML = '';
  parts.forEach(part => {
    if (part.type === 'html') {
      const el = document.createElement('div');
      // Handle tab placeholders within html chunks
      let chunk = part.content;
      Object.entries(tabMap).forEach(([k, v]) => {
        chunk = chunk.replace(k, `<pre class="tab-block">${_escHtml(v.trim())}</pre>`);
      });
      el.innerHTML = _parseHtmlChunk(chunk);
      container.appendChild(el);
    } else if (part.type === 'scale') {
      container.appendChild(_makeScaleBlock(part.root, part.scale));
    } else if (part.type === 'chord') {
      container.appendChild(_makeChordBlock(part.root, part.scale));
    }
  });
}

function _parseHtmlChunk(html) {
  // Allow h3, p, ul, li, strong, em — strip anything else (keeping text)
  return html
    .replace(/<p class="formula">([\s\S]*?)<\/p>/gi, '<div class="formula-box">$1</div>')
    .replace(/<p class="mono">([\s\S]*?)<\/p>/gi, '<div class="formula-box" style="color:var(--cream)">$1</div>');
}

function _escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function _makeScaleBlock(root, type) {
  const wrap = document.createElement('div');
  wrap.className = 'diagram-wrap';
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block';
  const ctx = canvas.getContext('2d');
  const board = scaleFretboard(root, type, 12);
  drawScale(ctx, board, { fretCount: 12 });
  wrap.appendChild(canvas);
  wrap.insertAdjacentHTML('beforeend', `<div class="diagram-caption">${root} ${type} — amber = root</div>`);
  return wrap;
}

function _makeChordBlock(root, type) {
  const voicing = getVoicing(root, type);
  const wrap = document.createElement('div');
  wrap.className = 'diagram-wrap';
  const canvas = document.createElement('canvas');
  canvas.width = 160; canvas.height = 200;
  canvas.style.cssText = 'display:inline-block';
  drawChord(canvas.getContext('2d'), voicing, { w: 160, h: 200 });
  wrap.appendChild(canvas);
  return wrap;
}
