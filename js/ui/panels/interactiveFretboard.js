// Interactive Fretboard — flagship tool panel
import { pcIndex, scalePCs, scaleNotes, chordNotes, noteLabels, spellNote, noteName, kSharp } from '../../data/music.js';
import { kPcColors, noteColor } from '../../data/noteColors.js';
import { getAllVoicings } from '../../data/chords.js';
import { kProgDegrees } from '../../data/styles.js';
import { playHz, fretHz } from '../../logic/audio.js';

// ── Canvas layout constants ───────────────────────────────────────
const PAD_L = 32, PAD_R = 14, PAD_T = 22, PAD_B = 26;
const NUT_W = 8, FRET_W = 34, ROW_H = 38;
const STRINGS = 6, FRETS = 24;
const CANVAS_W = PAD_L + NUT_W + FRETS * FRET_W + PAD_R; // 862
const CANVAS_H = PAD_T + (STRINGS - 1) * ROW_H + PAD_B;  // 238
const INLAYS_SINGLE = [3, 5, 7, 9, 15, 17, 19, 21];
const INLAYS_DOUBLE = [12, 24];
const OPEN_MIDI = [40, 45, 50, 55, 59, 64]; // low E → high e
const STRING_NAMES = ['E', 'A', 'D', 'G', 'B', 'e'];

// ── Module-level state ────────────────────────────────────────────
const _s = {
  level: 'beginner',
  mode: 'notes',
  notes:  { findNote: null, behavior: 'just-this', placed: [] },
  scales: { root: 'C', scale: 'major', singlePos: false, posIdx: 0 },
  chords: { root: 'C', type: 'maj', voicingIdx: 0 },
  progs:  { key: 'C', prog: 'I-IV-V', stepIdx: 0, smooth: false },
  coachDone: false,
};

// DOM element refs (populated in initInteractiveFretboard)
let _canvas = null;
let _ctx2d = null;
let _dpr = 1;

// ── Music logic helpers ───────────────────────────────────────────

function _fretToMidi(stringIdx, fret) {
  return OPEN_MIDI[stringIdx] + fret;
}

function _getPcAtFret(stringIdx, fret) {
  return (_fretToMidi(stringIdx, fret)) % 12;
}

// Scale positions: group scale notes into 4-fret windows
function _getScalePositions(root, scale) {
  const pcs = scalePCs(root, scale);
  // Collect all frets per string
  const allNotes = [];
  for (let s = 0; s < STRINGS; s++) {
    for (let f = 0; f <= FRETS; f++) {
      if (pcs.includes(_getPcAtFret(s, f))) {
        allNotes.push({ s, f });
      }
    }
  }
  // Group into positions every 4 frets starting at 0,4,7,9,12,...
  const starts = [0, 2, 4, 5, 7, 9, 11, 12];
  return starts.map(start => ({
    start,
    notes: allNotes.filter(n => n.f >= start && n.f <= start + 4),
  })).filter(pos => pos.notes.length >= 4);
}

// Resolve a Roman numeral degree in a key to { root, type }
function _degreeToChord(degree, key) {
  const majorIntervals = [0, 2, 4, 5, 7, 9, 11]; // major scale intervals

  const keyPc = pcIndex(key);

  // Parse degree: handle i/I, ii/II, bVII, etc.
  let deg = degree;
  let semitoneOffset = 0;
  if (deg.startsWith('b')) {
    semitoneOffset = -1;
    deg = deg.slice(1);
  }

  // Dominant-type chords: I7, IV7
  let forceType = null;
  if (deg.endsWith('7') && !deg.includes('maj')) {
    forceType = '7';
    deg = deg.slice(0, -1);
  }

  const isMinor = deg === deg.toLowerCase();
  const degUpper = deg.toUpperCase();

  const romanMap = { 'I': 0, 'II': 1, 'III': 2, 'IV': 3, 'V': 4, 'VI': 5, 'VII': 6 };
  const idx = romanMap[degUpper];
  if (idx === undefined) return { root: key, type: 'maj' };

  // Flats are written out (bVI, bVII), so roots always count from the major scale;
  // upper case means major and lower case means minor.
  const rootPc = (keyPc + majorIntervals[idx] + semitoneOffset + 120) % 12;
  const root = spellNote(key, rootPc - keyPc, idx);
  const type = forceType ?? (!isMinor ? 'maj' : idx === 6 ? 'dim' : 'min');

  return { root, type };
}

// Build the list of markers to draw based on current state
function _getMarkers() {
  const markers = [];

  if (_s.mode === 'notes') {
    // Draw placed notes
    for (const p of _s.notes.placed) {
      const pc = _getPcAtFret(p.string, p.fret);
      const name = noteName(pc, false);
      markers.push({
        string: p.string, fret: p.fret,
        color: kPcColors[pc],
        label: name,
        isRoot: false,
        style: 'filled',
      });
    }
    // Highlight all instances of findNote
    if (_s.notes.findNote) {
      const targetPc = pcIndex(_s.notes.findNote);
      for (let s = 0; s < STRINGS; s++) {
        for (let f = 0; f <= FRETS; f++) {
          if (_getPcAtFret(s, f) === targetPc) {
            // Don't double-render if already placed
            const already = _s.notes.placed.some(p => p.string === s && p.fret === f);
            if (!already) {
              markers.push({
                string: s, fret: f,
                color: kPcColors[targetPc],
                label: _s.notes.findNote,
                isRoot: false,
                style: 'highlight',
              });
            }
          }
        }
      }
    }
  } else if (_s.mode === 'scales') {
    const { root, scale, singlePos, posIdx } = _s.scales;
    const pcs = scalePCs(root, scale);
    const rootPc = pcIndex(root);
    const labels = noteLabels(scaleNotes(root, scale));

    let noteSet;
    if (singlePos) {
      const positions = _getScalePositions(root, scale);
      const pos = positions[posIdx % positions.length];
      noteSet = pos ? pos.notes : [];
    } else {
      // All notes on all strings
      noteSet = [];
      for (let s = 0; s < STRINGS; s++) {
        for (let f = 0; f <= FRETS; f++) {
          if (pcs.includes(_getPcAtFret(s, f))) {
            noteSet.push({ s, f });
          }
        }
      }
    }

    for (const n of noteSet) {
      const pc = _getPcAtFret(n.s, n.f);
      markers.push({
        string: n.s, fret: n.f,
        color: kPcColors[pc],
        label: labels[pc],
        isRoot: pc === rootPc,
        style: 'filled',
      });
    }
  } else if (_s.mode === 'chords') {
    const { root, type, voicingIdx } = _s.chords;
    const voicings = getAllVoicings(root, type);
    const voicing = voicings[voicingIdx % voicings.length];
    if (voicing) {
      const rootPc = pcIndex(root);
      const labels = noteLabels(chordNotes(root, type));
      const base = voicing.base ?? 0;
      for (let s = 0; s < STRINGS; s++) {
        const rawFret = voicing.frets[s];
        if (rawFret < 0) continue; // muted
        const actualFret = rawFret === 0 ? 0 : rawFret; // base already included in frets array
        const pc = _getPcAtFret(s, actualFret);
        markers.push({
          string: s, fret: actualFret,
          color: kPcColors[pc],
          label: labels[pc],
          isRoot: pc === rootPc,
          style: actualFret === 0 ? 'open' : 'filled',
        });
      }
    }
  } else if (_s.mode === 'progressions') {
    const { key, prog, stepIdx } = _s.progs;
    const degrees = kProgDegrees[prog] ?? ['I'];
    const degree = degrees[stepIdx % degrees.length];
    const { root, type } = _degreeToChord(degree, key);
    const voicings = getAllVoicings(root, type);
    const voicing = voicings[0];
    if (voicing) {
      const rootPc = pcIndex(root);
      const labels = noteLabels(chordNotes(root, type));
      for (let s = 0; s < STRINGS; s++) {
        const rawFret = voicing.frets[s];
        if (rawFret < 0) continue;
        const pc = _getPcAtFret(s, rawFret);
        markers.push({
          string: s, fret: rawFret,
          color: kPcColors[pc],
          label: labels[pc],
          isRoot: pc === rootPc,
          style: rawFret === 0 ? 'open' : 'filled',
        });
      }
    }
  }

  return markers;
}

// ── Canvas rendering ──────────────────────────────────────────────

function _fretX(fret) {
  // fret=0 is nut left edge; fret 1 starts after nut
  return PAD_L + NUT_W + fret * FRET_W;
}

function _stringY(stringIdx) {
  // string 0 = low E (top), 5 = high e (bottom)
  return PAD_T + stringIdx * ROW_H;
}

function _draw() {
  if (!_canvas || !_ctx2d) return;
  const cx = _ctx2d;
  const w = CANVAS_W;
  const h = CANVAS_H;

  cx.save();
  cx.scale(_dpr, _dpr);

  // Background
  cx.fillStyle = '#161616';
  cx.fillRect(0, 0, w, h);

  // ── Fret lines ──
  cx.strokeStyle = '#3A3832';
  cx.lineWidth = 1;
  for (let f = 0; f <= FRETS; f++) {
    const x = _fretX(f);
    cx.beginPath();
    cx.moveTo(x, PAD_T);
    cx.lineTo(x, PAD_T + (STRINGS - 1) * ROW_H);
    cx.stroke();
  }
  // Right edge
  const xRight = _fretX(FRETS) + FRET_W;
  cx.beginPath();
  cx.moveTo(xRight, PAD_T);
  cx.lineTo(xRight, PAD_T + (STRINGS - 1) * ROW_H);
  cx.stroke();

  // ── Nut ──
  const nutX = PAD_L;
  cx.fillStyle = '#C8B890';
  cx.beginPath();
  cx.roundRect
    ? cx.roundRect(nutX, PAD_T - 2, NUT_W, (STRINGS - 1) * ROW_H + 4, 2)
    : (() => { cx.rect(nutX, PAD_T - 2, NUT_W, (STRINGS - 1) * ROW_H + 4); })();
  cx.fill();

  // ── Strings ──
  const stringWidths = [2.2, 1.9, 1.6, 1.3, 1.0, 0.7]; // low E → high e
  const stringColor = '#5A5450';
  for (let s = 0; s < STRINGS; s++) {
    const y = _stringY(s);
    cx.strokeStyle = stringColor;
    cx.lineWidth = stringWidths[s];
    cx.beginPath();
    cx.moveTo(PAD_L, y);
    cx.lineTo(xRight, y);
    cx.stroke();
  }

  // ── Inlay dots ──
  cx.fillStyle = '#252320';
  for (const f of INLAYS_SINGLE) {
    if (f > FRETS) continue;
    const x = _fretX(f) + FRET_W / 2 - FRET_W / 2;
    const cx2 = _fretX(f - 1) + FRET_W / 2;
    const cy2 = _stringY(2) + ROW_H / 2; // between strings 2 and 3
    cx.beginPath();
    cx.arc(cx2, cy2, 4, 0, Math.PI * 2);
    cx.fill();
  }
  for (const f of INLAYS_DOUBLE) {
    if (f > FRETS) continue;
    const cx2 = _fretX(f - 1) + FRET_W / 2;
    cx.beginPath();
    cx.arc(cx2, _stringY(1) + ROW_H / 2, 4, 0, Math.PI * 2);
    cx.fill();
    cx.beginPath();
    cx.arc(cx2, _stringY(3) + ROW_H / 2, 4, 0, Math.PI * 2);
    cx.fill();
  }

  // ── Fret number labels ──
  const labelFrets = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
  cx.fillStyle = '#5A5450';
  cx.font = '10px Inter, sans-serif';
  cx.textAlign = 'center';
  cx.textBaseline = 'bottom';
  for (const f of labelFrets) {
    if (f > FRETS) continue;
    const x = _fretX(f - 1) + FRET_W / 2;
    cx.fillText(String(f), x, PAD_T - 4);
  }

  // ── String name labels ──
  cx.fillStyle = '#7A7470';
  cx.font = '11px Inter, sans-serif';
  cx.textAlign = 'right';
  cx.textBaseline = 'middle';
  for (let s = 0; s < STRINGS; s++) {
    cx.fillText(STRING_NAMES[s], PAD_L - 4, _stringY(s));
  }

  // ── Markers ──
  const markers = _getMarkers();
  for (const m of markers) {
    _drawMarker(cx, m);
  }

  cx.restore();
}

function _drawMarker(cx, m) {
  const x = m.fret === 0
    ? PAD_L - 14 // open string: draw to the left of nut
    : _fretX(m.fret - 1) + FRET_W / 2;
  const y = _stringY(m.string);
  const r = 12;

  if (m.style === 'open') {
    // Open string: hollow circle
    cx.strokeStyle = m.color;
    cx.lineWidth = 2;
    cx.beginPath();
    cx.arc(x, y, r - 2, 0, Math.PI * 2);
    cx.stroke();
    // Note label
    cx.fillStyle = m.color;
    cx.font = 'bold 9px Inter, sans-serif';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.fillText(m.label, x, y);
    return;
  }

  if (m.style === 'highlight') {
    // Semi-transparent highlight
    cx.globalAlpha = 0.3;
    cx.fillStyle = m.color;
    cx.beginPath();
    cx.arc(x, y, r, 0, Math.PI * 2);
    cx.fill();
    cx.globalAlpha = 1;
    cx.strokeStyle = m.color;
    cx.lineWidth = 1.5;
    cx.beginPath();
    cx.arc(x, y, r, 0, Math.PI * 2);
    cx.stroke();
    cx.fillStyle = m.color;
    cx.font = 'bold 9px Inter, sans-serif';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.fillText(m.label, x, y);
    return;
  }

  // 'filled': solid circle
  cx.fillStyle = m.color;
  cx.beginPath();
  cx.arc(x, y, r, 0, Math.PI * 2);
  cx.fill();

  // Root ring: amber outline +3px
  if (m.isRoot) {
    cx.strokeStyle = '#E8A838';
    cx.lineWidth = 3;
    cx.beginPath();
    cx.arc(x, y, r + 3, 0, Math.PI * 2);
    cx.stroke();
  }

  // Label text: white on dark colors, dark on light colors
  const isDark = _colorIsDark(m.color);
  cx.fillStyle = isDark ? '#FFFFFF' : '#1A1A1A';
  cx.font = 'bold 9px Inter, sans-serif';
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  cx.fillText(m.label, x, y);
}

function _colorIsDark(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 128;
}

// ── Click handler ─────────────────────────────────────────────────

function _onCanvasClick(e) {
  const rect = _canvas.getBoundingClientRect();
  const scaleX = CANVAS_W / rect.width;
  const scaleY = CANVAS_H / rect.height;
  const cx2 = (e.clientX - rect.left) * scaleX;
  const cy2 = (e.clientY - rect.top) * scaleY;

  // Determine which string was clicked (nearest)
  let bestString = 0, bestDist = Infinity;
  for (let s = 0; s < STRINGS; s++) {
    const dist = Math.abs(cy2 - _stringY(s));
    if (dist < bestDist) { bestDist = dist; bestString = s; }
  }
  if (bestDist > ROW_H * 0.75) return; // too far from any string

  // Determine which fret was clicked
  // fret 0 = open (before nut), fret 1..FRETS = fretted
  let clickedFret = 0;
  if (cx2 >= PAD_L + NUT_W) {
    const relX = cx2 - (PAD_L + NUT_W);
    clickedFret = Math.floor(relX / FRET_W) + 1;
    if (clickedFret > FRETS) clickedFret = FRETS;
  } else if (cx2 >= PAD_L - 20) {
    clickedFret = 0; // open string zone
  } else {
    return;
  }

  // Play the note
  playHz(fretHz(bestString, clickedFret));

  // Update state based on mode
  if (_s.mode === 'notes') {
    const behavior = _s.notes.behavior;
    const pc = _getPcAtFret(bestString, clickedFret);
    const noteName2 = noteName(pc, false);

    if (behavior === 'just-this') {
      _s.notes.placed.push({ string: bestString, fret: clickedFret });
      if (_s.notes.placed.length > 20) _s.notes.placed.shift();
    } else if (behavior === 'all-matching') {
      _s.notes.placed = [];
      for (let s = 0; s < STRINGS; s++) {
        for (let f = 0; f <= FRETS; f++) {
          if (_getPcAtFret(s, f) === pc) {
            _s.notes.placed.push({ string: s, fret: f });
          }
        }
      }
    } else if (behavior === 'step1') {
      // Add note 2 frets up on same string
      const newFret = Math.min(clickedFret + 2, FRETS);
      _s.notes.placed.push({ string: bestString, fret: newFret });
    } else if (behavior === 'step2') {
      // Add note 2 frets up on adjacent higher string
      const newString = Math.min(bestString + 1, STRINGS - 1);
      _s.notes.placed.push({ string: newString, fret: clickedFret });
    } else if (behavior === 'step3') {
      // Add note 5 frets up (octave pattern)
      const newFret = Math.min(clickedFret + 5, FRETS);
      _s.notes.placed.push({ string: bestString, fret: newFret });
    }
  } else if (_s.mode === 'progressions') {
    // Click advances to next step
    const degrees = kProgDegrees[_s.progs.prog] ?? ['I'];
    _s.progs.stepIdx = (_s.progs.stepIdx + 1) % degrees.length;
    _syncProgDisplay();
  }

  _draw();
}

// ── Level gating ──────────────────────────────────────────────────

function _applyLevel() {
  const level = _s.level;
  const intermediateEls = document.querySelectorAll('#panel-interactiveFretboard .ifb-intermediate');
  intermediateEls.forEach(el => {
    el.style.display = (level === 'beginner') ? 'none' : '';
  });

  // If active mode is gated, switch to notes
  if (level === 'beginner' && (_s.mode === 'chords' || _s.mode === 'progressions')) {
    _s.mode = 'notes';
  }

  // Sync the mode button states
  document.querySelectorAll('#panel-interactiveFretboard .ifb-mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === _s.mode);
    if (btn.classList.contains('ifb-intermediate')) {
      btn.disabled = (level === 'beginner');
    }
  });

  _showActiveCtxPanel();
}

function _showActiveCtxPanel() {
  document.querySelectorAll('#panel-interactiveFretboard .ifb-ctx-panel').forEach(p => {
    p.classList.toggle('active', p.id === `ifb-ctx-${_s.mode}`);
  });
}

function _syncControls() {
  const wrap = document.getElementById('panel-interactiveFretboard');
  if (!wrap) return;

  // Level buttons
  wrap.querySelectorAll('.ifb-level-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.level === _s.level);
  });

  // Mode buttons
  wrap.querySelectorAll('.ifb-mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === _s.mode);
  });

  // Notes controls
  const findSel = wrap.querySelector('#ifb-find-note');
  if (findSel) findSel.value = _s.notes.findNote ?? '';
  const behavSel = wrap.querySelector('#ifb-behavior');
  if (behavSel) behavSel.value = _s.notes.behavior;

  // Scales controls
  const scaleRootSel = wrap.querySelector('#ifb-scale-root');
  if (scaleRootSel) scaleRootSel.value = _s.scales.root;
  const scaleSel = wrap.querySelector('#ifb-scale-type');
  if (scaleSel) scaleSel.value = _s.scales.scale;
  const posToggle = wrap.querySelector('#ifb-single-pos');
  if (posToggle) posToggle.checked = _s.scales.singlePos;

  // Chords controls
  const chordRootSel = wrap.querySelector('#ifb-chord-root');
  if (chordRootSel) chordRootSel.value = _s.chords.root;
  const chordTypeSel = wrap.querySelector('#ifb-chord-type');
  if (chordTypeSel) chordTypeSel.value = _s.chords.type;

  // Inversion buttons
  wrap.querySelectorAll('.ifb-inv-btn').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.inv) === _s.chords.voicingIdx);
  });

  // Progressions controls
  const progKeySel = wrap.querySelector('#ifb-prog-key');
  if (progKeySel) progKeySel.value = _s.progs.key;

  // Prog buttons
  wrap.querySelectorAll('.ifb-prog-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.prog === _s.progs.prog);
  });

  _syncProgDisplay();
  _showActiveCtxPanel();
}

function _syncProgDisplay() {
  const wrap = document.getElementById('panel-interactiveFretboard');
  if (!wrap) return;
  const degrees = kProgDegrees[_s.progs.prog] ?? ['I'];
  const deg = degrees[_s.progs.stepIdx % degrees.length];
  const display = wrap.querySelector('#ifb-prog-display');
  if (display) display.textContent = deg;
  const stepEl = wrap.querySelector('#ifb-prog-step');
  if (stepEl) stepEl.textContent = `${_s.progs.stepIdx + 1} / ${degrees.length}`;
}

// ── Onboarding coach marks ────────────────────────────────────────

function _initCoach(outerEl) {
  if (_s.coachDone) return;

  const steps = [
    'Click any fret to hear it',
    'Switch modes above to explore scales, chords & progressions',
    'The legend below explains the colors',
  ];
  let step = 0;

  const coach = document.createElement('div');
  coach.className = 'ifb-coach';

  const text = document.createElement('div');
  text.className = 'ifb-coach-text';

  const btns = document.createElement('div');
  btns.className = 'ifb-coach-btns';

  const nextBtn = document.createElement('button');
  nextBtn.className = 'btn';
  nextBtn.textContent = 'Next';

  const skipBtn = document.createElement('button');
  skipBtn.className = 'btn';
  skipBtn.style.cssText = 'background:transparent;border-color:var(--border);color:var(--muted)';
  skipBtn.textContent = 'Skip';

  btns.appendChild(skipBtn);
  btns.appendChild(nextBtn);
  coach.appendChild(text);
  coach.appendChild(btns);

  function showStep() {
    text.textContent = steps[step];
    nextBtn.textContent = step === steps.length - 1 ? 'Got it' : 'Next';
  }

  function finish() {
    _s.coachDone = true;
    coach.remove();
  }

  nextBtn.addEventListener('click', () => {
    step++;
    if (step >= steps.length) finish();
    else showStep();
  });

  skipBtn.addEventListener('click', finish);

  showStep();
  outerEl.appendChild(coach);
}

// ── Build HTML ────────────────────────────────────────────────────

function _buildHTML() {
  const notes = kSharp;
  const noteOpts = notes.map(n => `<option value="${n}">${n}</option>`).join('');
  const rootOpts = notes.map(n => `<option value="${n}">${n}</option>`).join('');

  const scaleGroups = [
    {
      label: 'Major & Modes',
      scales: ['major', 'natural minor', 'harmonic minor', 'dorian', 'phrygian', 'lydian', 'mixolydian'],
    },
    {
      label: 'Pentatonic & Blues',
      scales: ['pentatonic major', 'pentatonic minor', 'blues'],
    },
    {
      label: 'Other',
      scales: ['whole tone', 'diminished'],
    },
  ];

  const scaleOptGroups = scaleGroups.map(g =>
    `<optgroup label="${g.label}">${g.scales.map(s => `<option value="${s}">${s}</option>`).join('')}</optgroup>`
  ).join('');

  const chordTypes = ['maj','min','7','maj7','min7','dim','aug','sus2','sus4','add9'];
  const chordTypeOpts = chordTypes.map(t => `<option value="${t}">${t}</option>`).join('');

  const progList = Object.keys(kProgDegrees);
  const progBtns = progList.map(p =>
    `<button class="btn ifb-prog-btn" data-prog="${p}">${p}</button>`
  ).join('');

  return `
<div class="ifb-wrap">
  <div class="ifb-header">
    <div class="panel-title">INTERACTIVE FRETBOARD</div>
    <div class="panel-subtitle">Click any fret to hear it — explore notes, scales, chords, and progressions.</div>
  </div>

  <div class="ifb-level-bar">
    <button class="ifb-level-btn active" data-level="beginner">Beginner</button>
    <button class="ifb-level-btn" data-level="intermediate">Intermediate</button>
    <button class="ifb-level-btn" data-level="advanced">Advanced</button>
  </div>

  <div class="ifb-mode-bar">
    <button class="ifb-mode-btn active" data-mode="notes">Notes</button>
    <button class="ifb-mode-btn" data-mode="scales">Scales</button>
    <button class="ifb-mode-btn ifb-intermediate" data-mode="chords" disabled>Chords</button>
    <button class="ifb-mode-btn ifb-intermediate" data-mode="progressions" disabled>Progressions</button>
  </div>

  <div class="ifb-context">

    <div class="ifb-ctx-panel active" id="ifb-ctx-notes">
      <span class="ifb-label">Find note</span>
      <select id="ifb-find-note" class="select-sm">
        <option value="">— off —</option>
        ${noteOpts}
      </select>
      <span class="ifb-label">Behavior</span>
      <select id="ifb-behavior" class="select-sm">
        <option value="just-this">Place this dot</option>
        <option value="all-matching">Show all matching</option>
      </select>
      <button class="btn" id="ifb-clear-btn">Clear</button>
    </div>

    <div class="ifb-ctx-panel" id="ifb-ctx-scales">
      <span class="ifb-label">Root</span>
      <select id="ifb-scale-root" class="select-sm">${rootOpts}</select>
      <span class="ifb-label">Scale</span>
      <select id="ifb-scale-type" class="select-sm">${scaleOptGroups}</select>
      <label class="ifb-toggle-row">
        <input type="checkbox" id="ifb-single-pos"> Single position
      </label>
      <div class="ifb-pos-stepper" id="ifb-pos-stepper" style="display:none">
        <button class="btn" id="ifb-pos-prev">&#8592;</button>
        <span class="ifb-pos-label" id="ifb-pos-label">Position 1</span>
        <button class="btn" id="ifb-pos-next">&#8594;</button>
      </div>
    </div>

    <div class="ifb-ctx-panel ifb-intermediate" id="ifb-ctx-chords">
      <span class="ifb-label">Root</span>
      <select id="ifb-chord-root" class="select-sm">${rootOpts}</select>
      <span class="ifb-label">Type</span>
      <select id="ifb-chord-type" class="select-sm">${chordTypeOpts}</select>
      <span class="ifb-label">Voicing</span>
      <div>
        <button class="btn ifb-inv-btn active" data-inv="0">1</button>
        <button class="btn ifb-inv-btn" data-inv="1">2</button>
        <button class="btn ifb-inv-btn" data-inv="2">3</button>
      </div>
    </div>

    <div class="ifb-ctx-panel ifb-intermediate" id="ifb-ctx-progressions">
      <span class="ifb-label">Key</span>
      <select id="ifb-prog-key" class="select-sm">${rootOpts}</select>
      <div class="ifb-prog-starter">${progBtns}</div>
      <div class="ifb-prog-player">
        <button class="btn" id="ifb-prog-prev">&#8592;</button>
        <div class="ifb-prog-display" id="ifb-prog-display">I</div>
        <button class="btn" id="ifb-prog-next">&#8594;</button>
        <span id="ifb-prog-step" style="font-size:12px;color:var(--muted)">1 / 3</span>
      </div>
    </div>

  </div>

  <div class="ifb-fretboard-outer" id="ifb-outer">
    <canvas id="ifb-canvas"></canvas>
  </div>

  <details class="ifb-legend" open>
    <summary>Legend</summary>
    <div class="ifb-legend-grid" id="ifb-legend-grid"></div>
  </details>

</div>`;
}

function _buildLegend(container) {
  const names = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  container.innerHTML = names.map(n => {
    const col = noteColor(n);
    return `<div class="ifb-legend-item">
      <div class="ifb-legend-dot" style="background:${col}"></div>
      <span>${n}</span>
    </div>`;
  }).join('') + `
  <div style="width:100%;height:1px;background:var(--border);margin:8px 0"></div>
  <div class="ifb-legend-item">
    <div class="ifb-legend-dot root" style="background:#E85454"></div>
    <span>Root note (amber ring)</span>
  </div>
  <div class="ifb-legend-item">
    <div class="ifb-legend-dot hollow" style="color:#888580;width:20px;height:20px;border-radius:50%"></div>
    <span>Open string</span>
  </div>`;
}

// ── Setup canvas HiDPI ────────────────────────────────────────────

function _setupCanvas() {
  _dpr = window.devicePixelRatio || 1;
  _canvas.width = CANVAS_W * _dpr;
  _canvas.height = CANVAS_H * _dpr;
  _canvas.style.width = CANVAS_W + 'px';
  _canvas.style.height = CANVAS_H + 'px';
  _ctx2d = _canvas.getContext('2d');
}

// ── Wire events ───────────────────────────────────────────────────

function _wireEvents(wrap) {
  // Level buttons
  wrap.querySelectorAll('.ifb-level-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      _s.level = btn.dataset.level;
      wrap.querySelectorAll('.ifb-level-btn').forEach(b => b.classList.toggle('active', b === btn));
      _applyLevel();
      _draw();
    });
  });

  // Mode buttons
  wrap.querySelectorAll('.ifb-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      _s.mode = btn.dataset.mode;
      wrap.querySelectorAll('.ifb-mode-btn').forEach(b => b.classList.toggle('active', b === btn));
      _showActiveCtxPanel();
      _draw();
    });
  });

  // Notes: find-note select
  wrap.querySelector('#ifb-find-note').addEventListener('change', e => {
    _s.notes.findNote = e.target.value || null;
    _draw();
  });

  // Notes: behavior select
  wrap.querySelector('#ifb-behavior').addEventListener('change', e => {
    _s.notes.behavior = e.target.value;
  });

  // Notes: clear button
  wrap.querySelector('#ifb-clear-btn').addEventListener('click', () => {
    _s.notes.placed = [];
    _s.notes.findNote = null;
    wrap.querySelector('#ifb-find-note').value = '';
    _draw();
  });

  // Scales: root
  wrap.querySelector('#ifb-scale-root').addEventListener('change', e => {
    _s.scales.root = e.target.value;
    _updatePosLabel(wrap, _getScalePositions(_s.scales.root, _s.scales.scale));
    _draw();
  });

  // Scales: type
  wrap.querySelector('#ifb-scale-type').addEventListener('change', e => {
    _s.scales.scale = e.target.value;
    _s.scales.posIdx = 0;
    _updatePosLabel(wrap, _getScalePositions(_s.scales.root, _s.scales.scale));
    _draw();
  });

  // Scales: single position toggle
  wrap.querySelector('#ifb-single-pos').addEventListener('change', e => {
    _s.scales.singlePos = e.target.checked;
    const stepper = wrap.querySelector('#ifb-pos-stepper');
    stepper.style.display = _s.scales.singlePos ? 'flex' : 'none';
    _draw();
  });

  wrap.querySelector('#ifb-pos-prev').addEventListener('click', () => {
    const positions = _getScalePositions(_s.scales.root, _s.scales.scale);
    _s.scales.posIdx = (_s.scales.posIdx - 1 + positions.length) % positions.length;
    _updatePosLabel(wrap, positions);
    _draw();
  });

  wrap.querySelector('#ifb-pos-next').addEventListener('click', () => {
    const positions = _getScalePositions(_s.scales.root, _s.scales.scale);
    _s.scales.posIdx = (_s.scales.posIdx + 1) % positions.length;
    _updatePosLabel(wrap, positions);
    _draw();
  });

  // Chords: root
  wrap.querySelector('#ifb-chord-root').addEventListener('change', e => {
    _s.chords.root = e.target.value;
    _s.chords.voicingIdx = 0;
    _syncControls();
    _draw();
  });

  // Chords: type
  wrap.querySelector('#ifb-chord-type').addEventListener('change', e => {
    _s.chords.type = e.target.value;
    _s.chords.voicingIdx = 0;
    _syncControls();
    _draw();
  });

  // Chord voicing buttons
  wrap.querySelectorAll('.ifb-inv-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      _s.chords.voicingIdx = parseInt(btn.dataset.inv);
      wrap.querySelectorAll('.ifb-inv-btn').forEach(b => b.classList.toggle('active', b === btn));
      _draw();
    });
  });

  // Progressions: key
  wrap.querySelector('#ifb-prog-key').addEventListener('change', e => {
    _s.progs.key = e.target.value;
    _s.progs.stepIdx = 0;
    _syncProgDisplay();
    _draw();
  });

  // Progression buttons
  wrap.querySelectorAll('.ifb-prog-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      _s.progs.prog = btn.dataset.prog;
      _s.progs.stepIdx = 0;
      wrap.querySelectorAll('.ifb-prog-btn').forEach(b => b.classList.toggle('active', b === btn));
      _syncProgDisplay();
      _draw();
    });
  });

  // Progression navigation
  wrap.querySelector('#ifb-prog-prev').addEventListener('click', () => {
    const degrees = kProgDegrees[_s.progs.prog] ?? ['I'];
    _s.progs.stepIdx = (_s.progs.stepIdx - 1 + degrees.length) % degrees.length;
    _syncProgDisplay();
    _draw();
  });

  wrap.querySelector('#ifb-prog-next').addEventListener('click', () => {
    const degrees = kProgDegrees[_s.progs.prog] ?? ['I'];
    _s.progs.stepIdx = (_s.progs.stepIdx + 1) % degrees.length;
    _syncProgDisplay();
    _draw();
  });

  // Canvas click
  _canvas.addEventListener('click', _onCanvasClick);

  // Redraw on resize
  window.addEventListener('resize', () => {
    _setupCanvas();
    _draw();
  });
}

function _updatePosLabel(wrap, positions) {
  const label = wrap.querySelector('#ifb-pos-label');
  if (label) {
    const pos = positions[_s.scales.posIdx % positions.length];
    label.textContent = pos ? `Position ${_s.scales.posIdx + 1} (fret ${pos.start})` : `Position ${_s.scales.posIdx + 1}`;
  }
}

// ── Public API ────────────────────────────────────────────────────

/**
 * Preset the IFB from external code (e.g. styles explorer).
 * scale: scale type string, scaleRoot: root note, progression: prog id, key: key note
 */
export function ifbPreset({ scale, scaleRoot, progression, key } = {}) {
  if (scale) {
    _s.mode = 'scales';
    _s.scales.root = scaleRoot ?? 'A';
    _s.scales.scale = scale;
  }
  if (progression) {
    _s.progs.prog = progression;
    _s.progs.key = key ?? 'A';
    _s.progs.stepIdx = 0;
    if (!scale) _s.mode = 'progressions';
  }
  if (_canvas) {
    _draw();
    _syncControls();
    _applyLevel();
  }
}

export function initInteractiveFretboard() {
  const pane = document.getElementById('panel-interactiveFretboard');
  if (!pane) return;

  pane.innerHTML = _buildHTML();

  const wrap = pane.querySelector('.ifb-wrap');
  _canvas = pane.querySelector('#ifb-canvas');
  _setupCanvas();
  _wireEvents(pane);

  // Build legend
  const legendGrid = pane.querySelector('#ifb-legend-grid');
  if (legendGrid) _buildLegend(legendGrid);

  // Coach marks
  const outer = pane.querySelector('#ifb-outer');
  if (outer) _initCoach(outer);

  // Initial state
  _applyLevel();
  _syncControls();
  _draw();

  // Listen for preset events from other panels
  document.addEventListener('ifb:preset', ({ detail }) => {
    ifbPreset(detail);
  });
}
