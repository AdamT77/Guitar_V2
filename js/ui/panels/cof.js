// Circle of Fifths panel — click wheel to select key, click chord pills to hear them
import { kMajors, kMinors, keyInfo, neighbourKeys } from '../../data/theory.js';
import { drawCoF, cofHitTest, COF_SIZE } from '../draw.js';
import { chordNotes } from '../../data/music.js';
import { Progress } from '../../logic/progress.js';
import { playChordNotes, parseChord } from '../../logic/audio.js';

let _selected = 'C', _neighbourMode = false;

export function initCoF() {
  const pane = document.getElementById('panel-cof');
  pane.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">CIRCLE OF FIFTHS</div>
      <div class="panel-subtitle">Click a key to explore — click any chord to hear it</div>
    </div>
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:20px">
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;color:var(--muted)">
        <input type="checkbox" id="cof-neighbour-toggle" style="accent-color:var(--amber)">
        Show neighbouring keys
      </label>
    </div>
    <div class="cof-layout">
      <div class="cof-canvas-wrap">
        <canvas id="cof-canvas" width="${COF_SIZE}" height="${COF_SIZE}" style="cursor:pointer;display:block"></canvas>
      </div>
      <div class="cof-info" id="cof-info"></div>
    </div>`;

  const canvas = document.getElementById('cof-canvas');
  const ctx = canvas.getContext('2d');

  canvas.addEventListener('click', e => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = COF_SIZE / rect.width;
    const scaleY = COF_SIZE / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top)  * scaleY;
    const hit = cofHitTest(x, y, kMajors, kMinors);
    if (hit) { _selected = hit; Progress.markToolUsed('circle'); _render(ctx); }
  });

  document.getElementById('cof-neighbour-toggle').addEventListener('change', e => {
    _neighbourMode = e.target.checked;
    _render(ctx);
  });

  _render(ctx);
}

function _render(ctx) {
  const neighbours = _neighbourMode ? new Set(neighbourKeys(_selected)) : new Set();
  drawCoF(ctx, _selected, neighbours, kMajors, kMinors);
  _renderInfo();
}

function _renderInfo() {
  const info   = keyInfo(_selected);
  const infoEl = document.getElementById('cof-info');
  infoEl.innerHTML = `
    <div class="cof-key-title">${info.label} ${info.isMinor ? 'minor' : 'major'}</div>
    <div class="cof-sig">${info.sigText}</div>
    <div class="cof-chords-label">Diatonic chords <span style="font-size:10px;color:var(--muted);font-weight:400;text-transform:none;letter-spacing:0">(click to hear)</span></div>
    <div class="wrap" id="cof-chord-pills">
      ${info.chords.map(c => `
        <div class="cof-chord-pill" data-chord="${c.name}" style="cursor:pointer" title="Play ${c.name}">
          <span class="cof-chord-numeral">${c.numeral}</span>
          <span class="cof-chord-name">${c.name}</span>
        </div>`).join('')}
    </div>`;

  // Attach play handlers to each chord pill
  infoEl.querySelectorAll('.cof-chord-pill[data-chord]').forEach(pill => {
    pill.addEventListener('click', () => {
      const parsed = parseChord(pill.dataset.chord);
      if (!parsed) return;
      const notes = chordNotes(parsed.root, parsed.type);
      if (notes.length) playChordNotes(notes, { strum: true, dur: 1.1 });

      // Brief highlight feedback
      pill.style.borderColor = 'var(--amber)';
      pill.style.background  = 'var(--amber-dim)';
      setTimeout(() => { pill.style.borderColor = ''; pill.style.background = ''; }, 600);
    });
  });
}
