// Chord Library panel — shows all chord types for a root, with multiple voicings
import { kChordRoots, kChordTypes, kTypeLabel, getVoicing, getAllVoicings } from '../../data/chords.js';
import { chordNotes } from '../../data/music.js';
import { drawChord } from '../draw.js';
import { Progress } from '../../logic/progress.js';
import { playHz } from '../../logic/audio.js';

let _root = 'C', _type = 'maj';
let _voicings = [], _voicingIdx = 0;

export function initChordLib() {
  const pane = document.getElementById('panel-chordLib');
  pane.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">CHORD LIBRARY</div>
      <div class="panel-subtitle">Explore voicings — every chord can be played in multiple positions</div>
    </div>
    <div class="chord-filters">
      <select id="cl-root">${kChordRoots.map(r => `<option value="${r}"${r===_root?' selected':''}>${r}</option>`).join('')}</select>
      <select id="cl-type">${kChordTypes.map(t => `<option value="${t}"${t===_type?' selected':''}>${kTypeLabel[t]??t}</option>`).join('')}</select>
    </div>
    <div class="chord-grid" id="cl-grid"></div>

    <div class="chord-detail" id="cl-detail">
      <div class="chord-detail-inner">
        <div class="chord-detail-header">
          <div class="chord-detail-name" id="cl-detail-name"></div>
          <button class="chord-detail-close" id="cl-detail-close">✕</button>
        </div>

        <!-- Voicing navigator -->
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px">
          <button class="btn" id="cl-voicing-prev" style="padding:6px 10px">◀</button>
          <div id="cl-voicing-label" style="flex:1;text-align:center;font-size:12px;color:var(--muted);font-weight:600;text-transform:uppercase;letter-spacing:.06em"></div>
          <button class="btn" id="cl-voicing-next" style="padding:6px 10px">▶</button>
        </div>

        <div style="display:flex;gap:20px;align-items:flex-start">
          <canvas id="cl-detail-canvas" width="160" height="200"></canvas>
          <div style="flex:1">
            <div class="label-sm" style="margin-bottom:8px">NOTES</div>
            <div class="wrap" id="cl-detail-notes"></div>
            <div class="label-sm" style="margin-top:14px;margin-bottom:6px">ALL VOICINGS</div>
            <div id="cl-voicing-dots" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px"></div>
            <button class="btn primary" id="cl-play-btn" style="width:100%">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
              Play chord
            </button>
          </div>
        </div>
      </div>
    </div>`;

  document.getElementById('cl-root').addEventListener('change', e => { _root = e.target.value; _renderGrid(); });
  document.getElementById('cl-type').addEventListener('change', e => { _type = e.target.value; _renderGrid(); });
  document.getElementById('cl-detail-close').addEventListener('click', () =>
    document.getElementById('cl-detail').classList.remove('open'));
  document.getElementById('cl-detail').addEventListener('click', e => {
    if (e.target === document.getElementById('cl-detail'))
      document.getElementById('cl-detail').classList.remove('open');
  });
  document.getElementById('cl-voicing-prev').addEventListener('click', () => _stepVoicing(-1));
  document.getElementById('cl-voicing-next').addEventListener('click', () => _stepVoicing(1));
  document.getElementById('cl-play-btn').addEventListener('click', () => {
    const v = _voicings[_voicingIdx];
    if (v) _playVoicing(v);
  });

  _renderGrid();
}

function _renderGrid() {
  Progress.markToolUsed('chords');
  const grid = document.getElementById('cl-grid');
  grid.innerHTML = kChordTypes.map(t => `
    <div class="chord-card" data-type="${t}" title="${_root}${kTypeLabel[t]??t}">
      <div class="chord-card-name">${_root}<span style="color:var(--muted);font-size:12px">${kTypeLabel[t]??t}</span></div>
      <canvas class="cl-mini" data-type="${t}" width="120" height="150"></canvas>
    </div>`).join('');

  grid.querySelectorAll('.cl-mini').forEach(canvas => {
    const t = canvas.dataset.type;
    drawChord(canvas.getContext('2d'), getVoicing(_root, t), { w: 120, h: 150 });
    canvas.closest('.chord-card').addEventListener('click', () => _openDetail(_root, t));
  });

  grid.querySelectorAll('.chord-card').forEach(card =>
    card.classList.toggle('selected', card.dataset.type === _type));
}

function _openDetail(root, type) {
  _type = type;
  _voicings = getAllVoicings(root, type);
  _voicingIdx = 0;

  document.getElementById('cl-detail-name').textContent = `${root}${kTypeLabel[type]??type}`;
  const notes = chordNotes(root, type);
  document.getElementById('cl-detail-notes').innerHTML =
    notes.map((n, i) => `<span class="pill ${i===0?'accent':''}">${n}</span>`).join('');

  _renderVoicing();
  document.getElementById('cl-detail').classList.add('open');
}

function _renderVoicing() {
  const v = _voicings[_voicingIdx];
  if (!v) return;

  const canvas = document.getElementById('cl-detail-canvas');
  drawChord(canvas.getContext('2d'), v, { w: 160, h: 200 });

  document.getElementById('cl-voicing-label').textContent = v.label;

  // Voicing dots (one per voicing, highlight active)
  const dots = document.getElementById('cl-voicing-dots');
  dots.innerHTML = _voicings.map((vo, i) => `
    <button class="btn" data-idx="${i}" style="font-size:11px;padding:4px 10px;${i===_voicingIdx?'border-color:var(--amber);background:var(--amber-dim);color:var(--amber)':''}">${vo.label}</button>
  `).join('');
  dots.querySelectorAll('button[data-idx]').forEach(btn => {
    btn.addEventListener('click', () => { _voicingIdx = +btn.dataset.idx; _renderVoicing(); });
  });

  // Prev/next button states
  document.getElementById('cl-voicing-prev').style.opacity = _voicingIdx === 0 ? '0.3' : '1';
  document.getElementById('cl-voicing-next').style.opacity = _voicingIdx === _voicings.length - 1 ? '0.3' : '1';
}

function _stepVoicing(dir) {
  const next = _voicingIdx + dir;
  if (next >= 0 && next < _voicings.length) { _voicingIdx = next; _renderVoicing(); }
}

function _playVoicing(v) {
  // Strum notes in order (low E → high e) using the actual voicing frets
  const OPEN_MIDI = [40, 45, 50, 55, 59, 64];
  v.frets.forEach((f, si) => {
    if (f < 0) return;
    const hz = 440 * Math.pow(2, (OPEN_MIDI[si] + f - 69) / 12);
    playHz(hz, { delay: si * 0.06, dur: 1.3, vol: 0.16 });
  });
}
