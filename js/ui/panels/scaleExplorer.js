// Scale Explorer panel — fretboard map + play scale + click notes to hear
import { kScaleRoots, kScaleTypes } from '../../data/scales.js';
import { scaleFretboard, scaleNotes, kScaleFormulaText } from '../../data/music.js';
import { diatonic } from '../../data/theory.js';
import { drawScale } from '../draw.js';
import { Progress } from '../../logic/progress.js';
import { playHz, fretHz } from '../../logic/audio.js';

// drawScale constants (must match draw.js)
const PAD_L = 28, PAD_T = 18, COL_W = 32, ROW_H = 22;

let _root = 'A', _type = 'pentatonic minor';
let _board = [];
let _playTimer = null;

export function initScaleExplorer() {
  const pane = document.getElementById('panel-scaleExplorer');
  pane.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">SCALE EXPLORER</div>
      <div class="panel-subtitle">Full fretboard map — play scale or click any dot to hear it</div>
    </div>
    <div class="scale-controls">
      <select id="se-root">${kScaleRoots.map(r => `<option value="${r}"${r===_root?' selected':''}>${r}</option>`).join('')}</select>
      <select id="se-type">${kScaleTypes.map(t => `<option value="${t.id}"${t.id===_type?' selected':''}>${t.label}</option>`).join('')}</select>
      <button class="btn" id="se-play-btn" style="margin-left:auto;min-width:120px">
        <svg id="se-play-icon" width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
        <span id="se-play-label">Play scale</span>
      </button>
    </div>
    <div class="scale-fretboard-wrap" style="position:relative">
      <canvas id="se-canvas" style="cursor:pointer"></canvas>
      <div id="se-note-flash" style="position:absolute;top:4px;right:8px;font-family:var(--font-display);font-size:22px;color:var(--amber);opacity:0;transition:opacity .15s;pointer-events:none"></div>
    </div>
    <div class="scale-info">
      <div>
        <div class="label-sm" style="margin-bottom:6px">NOTES</div>
        <div class="wrap" id="se-notes"></div>
      </div>
      <div id="se-formula-wrap">
        <div class="label-sm" style="margin-bottom:6px">FORMULA</div>
        <div class="formula-box" id="se-formula"></div>
      </div>
      <div>
        <div class="label-sm" style="margin-bottom:8px">DIATONIC CHORDS</div>
        <div class="wrap" id="se-diatonic"></div>
      </div>
    </div>`;

  document.getElementById('se-root').addEventListener('change', e => { _root = e.target.value; _render(); });
  document.getElementById('se-type').addEventListener('change', e => { _type = e.target.value; _render(); });
  document.getElementById('se-play-btn').addEventListener('click', _togglePlay);

  const canvas = document.getElementById('se-canvas');
  canvas.addEventListener('click', _onCanvasClick);

  _render();
}

function _render() {
  _stopPlay();
  Progress.markToolUsed('scales');
  const canvas = document.getElementById('se-canvas');
  _board = scaleFretboard(_root, _type, 15);
  drawScale(canvas.getContext('2d'), _board, { fretCount: 15 });

  const notes = scaleNotes(_root, _type);
  document.getElementById('se-notes').innerHTML =
    notes.map((n, i) => `<span class="pill ${i===0?'accent':''}">${n}</span>`).join('');

  const formula = kScaleFormulaText[_type] ?? '';
  const fw = document.getElementById('se-formula-wrap');
  if (formula) { fw.style.display = ''; document.getElementById('se-formula').textContent = formula; }
  else fw.style.display = 'none';

  const steps7 = ['major','natural minor','harmonic minor','melodic minor','dorian','phrygian','lydian','mixolydian','aeolian','locrian','ionian'];
  const dia = document.getElementById('se-diatonic');
  if (steps7.includes(_type)) {
    const isMinor = ['natural minor','harmonic minor','aeolian'].includes(_type);
    const chords = diatonic(_root + (isMinor?'m':''), isMinor);
    dia.innerHTML = chords.map(c => `
      <div class="cof-chord-pill">
        <span class="cof-chord-numeral">${c.numeral}</span>
        <span class="cof-chord-name">${c.name}</span>
      </div>`).join('');
    dia.parentElement.style.display = '';
  } else {
    dia.parentElement.style.display = 'none';
  }
}

// ── Canvas click → play note ───────────────────────────────────────
function _onCanvasClick(e) {
  const canvas = document.getElementById('se-canvas');
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top)  * scaleY;

  let hit = null, minDist = 14;
  _board.forEach((strNotes, sIdx) => {
    const rowFromTop = 5 - sIdx;
    const cy = PAD_T + rowFromTop * ROW_H;
    strNotes.forEach(n => {
      const cx = n.fret === 0 ? PAD_L : PAD_L + (n.fret - 0.5) * COL_W;
      const d  = Math.hypot(mx - cx, my - cy);
      if (d < minDist) { minDist = d; hit = { sIdx, fret: n.fret, note: n.note }; }
    });
  });

  if (hit) {
    playHz(fretHz(hit.sIdx, hit.fret), { dur: 0.9 });
    _flashNote(hit.note);
  }
}

function _flashNote(name) {
  const el = document.getElementById('se-note-flash');
  if (!el) return;
  el.textContent = name;
  el.style.opacity = '1';
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.style.opacity = '0'; }, 600);
}

// ── Play/stop scale ───────────────────────────────────────────────
function _togglePlay() {
  if (_playTimer) { _stopPlay(); return; }
  _startPlay();
}

function _startPlay() {
  // Collect all note positions, sort by Hz ascending, remove near-duplicates
  const notes = [];
  _board.forEach((strNotes, sIdx) => {
    strNotes.forEach(n => notes.push({ sIdx, fret: n.fret, note: n.note, hz: fretHz(sIdx, n.fret) }));
  });
  notes.sort((a, b) => a.hz - b.hz);
  // Remove within 1 Hz of previous (enharmonic duplicates)
  const unique = notes.filter((n, i) => i === 0 || Math.abs(n.hz - notes[i-1].hz) > 1);

  let i = 0;
  _setPlayState(true);

  _playTimer = setInterval(() => {
    if (i >= unique.length) { _stopPlay(); return; }
    const n = unique[i++];
    playHz(n.hz, { dur: 0.45 });
    _flashNote(n.note);
  }, 280);
}

function _stopPlay() {
  if (_playTimer) { clearInterval(_playTimer); _playTimer = null; }
  _setPlayState(false);
}

function _setPlayState(playing) {
  const icon  = document.getElementById('se-play-icon');
  const label = document.getElementById('se-play-label');
  if (!icon || !label) return;
  if (playing) {
    icon.innerHTML  = '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';
    label.textContent = 'Stop';
  } else {
    icon.innerHTML  = '<polygon points="5,3 19,12 5,21"/>';
    label.textContent = 'Play scale';
  }
}
