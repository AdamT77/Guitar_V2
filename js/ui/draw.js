// Canvas drawing helpers — chord diagrams, scale fretboard, fretboard strip
// All functions take a CanvasRenderingContext2D as first arg

const C = {
  amber:   '#E8A838',
  cream:   '#F2EDE4',
  muted:   '#888580',
  string:  '#3A3A3A',
  fret:    '#2E2E2E',
  ink:     '#111111',
  bg:      '#1C1C1C',
  border:  '#2E2E2E',
};

function txt(ctx, text, x, y, {color=C.cream, size=11, bold=false, align='center', font='Inter'}={}) {
  ctx.fillStyle = color;
  ctx.font = `${bold?'600 ':''}${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

// ── Chord diagram ──────────────────────────────────────────────────
export function drawChord(ctx, voicing, {w=160, h=200}={}) {
  ctx.clearRect(0, 0, w, h);
  const {frets, fingers, base} = voicing;

  const STRINGS = 6, FRETS_SHOWN = 5;
  const left = w * 0.18, right = w - w * 0.12;
  const top = 40;
  const colW = (right - left) / (STRINGS - 1);
  const rowH = (h - top - 16) / FRETS_SHOWN;

  const fretted = frets.filter(f => f > 0);
  const minFret = fretted.length ? Math.min(...fretted) : 1;
  const maxFret = fretted.length ? Math.max(...fretted) : 1;
  let startFret = 1, showNut = true;
  if (maxFret > FRETS_SHOWN) { startFret = minFret; showNut = false; }

  // Nut or position marker
  if (showNut) {
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.roundRect(left - 1, top - 5, right - left + 2, 4, 1);
    ctx.fill();
  } else {
    txt(ctx, `${startFret}fr`, left - 6, top + rowH * 0.7, {color:C.muted, size:10, align:'right'});
  }

  // Fret lines
  ctx.strokeStyle = C.fret; ctx.lineWidth = 1;
  for (let f = 0; f <= FRETS_SHOWN; f++) {
    const y = top + f * rowH;
    ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
  }
  // String lines
  ctx.strokeStyle = C.string; ctx.lineWidth = 1.2;
  for (let s = 0; s < STRINGS; s++) {
    const x = left + s * colW;
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top + FRETS_SHOWN * rowH); ctx.stroke();
  }

  // Dots
  for (let i = 0; i < frets.length; i++) {
    const f = frets[i], x = left + i * colW;
    if (f === -1) {
      txt(ctx, '×', x, top - 14, {color:C.muted, size:14});
    } else if (f === 0) {
      ctx.beginPath(); ctx.arc(x, top - 13, 5, 0, Math.PI * 2);
      ctx.strokeStyle = C.cream; ctx.lineWidth = 1.4; ctx.stroke();
    } else {
      const rel = f - startFret + 1;
      const y = top + (rel - 0.5) * rowH;
      ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fillStyle = C.amber; ctx.fill();
      const fn = fingers[i];
      if (fn > 0) txt(ctx, `${fn}`, x, y, {color:C.ink, size:11, bold:true});
    }
  }
}

// ── Scale fretboard ────────────────────────────────────────────────
export function drawScale(ctx, board, {fretCount=12}={}) {
  const PAD_L=28, PAD_T=18, COL_W=32, ROW_H=22;
  const w = PAD_L + COL_W * fretCount + 14;
  const h = PAD_T + ROW_H * 5 + 18;
  ctx.canvas.width = w; ctx.canvas.height = h;
  ctx.clearRect(0, 0, w, h);

  // Nut
  ctx.strokeStyle = C.cream; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(PAD_L, PAD_T); ctx.lineTo(PAD_L, PAD_T + ROW_H * 5); ctx.stroke();

  // Fret lines
  ctx.strokeStyle = C.fret; ctx.lineWidth = 1;
  for (let f = 1; f <= fretCount; f++) {
    const x = PAD_L + f * COL_W;
    ctx.beginPath(); ctx.moveTo(x, PAD_T); ctx.lineTo(x, PAD_T + ROW_H * 5); ctx.stroke();
  }

  // String lines
  ctx.strokeStyle = C.string; ctx.lineWidth = 1;
  for (let r = 0; r < 6; r++) {
    const y = PAD_T + r * ROW_H;
    ctx.beginPath(); ctx.moveTo(PAD_L, y); ctx.lineTo(PAD_L + COL_W * fretCount, y); ctx.stroke();
  }

  // Inlay fret numbers
  for (const f of [3,5,7,9,12]) {
    if (f > fretCount) continue;
    txt(ctx, `${f}`, PAD_L + (f - 0.5) * COL_W, h - 8, {color:C.muted, size:9});
  }

  // Notes: board[0]=low E at bottom, board[5]=high E at top (row 0)
  for (let sIdx = 0; sIdx < 6; sIdx++) {
    const rowFromTop = 5 - sIdx;
    const y = PAD_T + rowFromTop * ROW_H;
    for (const n of board[sIdx]) {
      const cx = n.fret === 0 ? PAD_L : PAD_L + (n.fret - 0.5) * COL_W;
      const r = n.isRoot ? 9 : 7;
      ctx.beginPath(); ctx.arc(cx, y, r, 0, Math.PI * 2);
      ctx.fillStyle = n.isRoot ? C.amber : C.cream; ctx.fill();
      if (!n.isRoot) {
        ctx.strokeStyle = C.fret; ctx.lineWidth = 1; ctx.stroke();
      }
      txt(ctx, n.note, cx, y, {color:C.ink, size:7.5, font:'Inter'});
    }
  }
}

// ── Fretboard strip (decorative, 28px tall) ───────────────────────
export function drawStrip(ctx, w, h, highlightPCs=[]) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#161616';
  ctx.fillRect(0, 0, w, h);

  const FRETS = 24, PAD = 16;
  const usableW = w - PAD * 2;
  const colW = usableW / FRETS;
  const STRINGS = 6;
  const strGap = (h - 4) / (STRINGS - 1);

  // Fret lines
  ctx.strokeStyle = '#2A2A2A'; ctx.lineWidth = 1;
  for (let f = 0; f <= FRETS; f++) {
    const x = PAD + f * colW;
    ctx.beginPath(); ctx.moveTo(x, 2); ctx.lineTo(x, h - 2); ctx.stroke();
  }
  // Nut
  ctx.strokeStyle = '#555'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(PAD, 2); ctx.lineTo(PAD, h - 2); ctx.stroke();

  // Strings
  const stringThickness = [1.8, 1.5, 1.3, 1.1, 0.9, 0.8];
  for (let s = 0; s < STRINGS; s++) {
    const y = 2 + s * strGap;
    ctx.strokeStyle = '#383830';
    ctx.lineWidth = stringThickness[s];
    ctx.beginPath(); ctx.moveTo(PAD, y); ctx.lineTo(PAD + usableW, y); ctx.stroke();
  }

  // Inlay dots at 3, 5, 7, 9, 12, 15, 17, 19, 21, 24
  for (const f of [3,5,7,9,15,17,19,21]) {
    const x = PAD + (f - 0.5) * colW;
    const y = h / 2;
    ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#333'; ctx.fill();
  }
  // Double dots at 12 and 24
  for (const f of [12, 24]) {
    const x = PAD + (f - 0.5) * colW;
    ctx.beginPath(); ctx.arc(x, h * 0.3, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#333'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, h * 0.7, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ── Circle of Fifths ──────────────────────────────────────────────
const R_OUTER = 130, R_MID = 92, R_INNER = 52;
const COF_SIZE = 290;

export function drawCoF(ctx, selected, neighbourSet=new Set(), kMajors=[], kMinors=[]) {
  const cx = COF_SIZE / 2, cy = COF_SIZE / 2;
  const N = 12, seg = (Math.PI * 2) / N;

  for (let i = 0; i < N; i++) {
    const a0 = i * seg - Math.PI / 2 - seg / 2;
    const a1 = a0 + seg;
    const major = kMajors[i];
    const minor = kMinors[i];
    const majSel = major === selected;
    const minSel = minor === selected;
    const majNeigh = neighbourSet.has(major);
    const minNeigh = neighbourSet.has(minor);

    _drawSegment(ctx, cx, cy, R_MID, R_OUTER, a0, a1, major, false, majSel, majNeigh);
    _drawSegment(ctx, cx, cy, R_INNER, R_MID, a0, a1, minor, true, minSel, minNeigh);
  }

  // Center circle
  ctx.beginPath(); ctx.arc(cx, cy, R_INNER, 0, Math.PI * 2);
  ctx.fillStyle = '#161616'; ctx.fill();
  ctx.strokeStyle = C.border; ctx.lineWidth = 1; ctx.stroke();

  ctx.fillStyle = C.muted;
  ctx.font = '500 9px Inter';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('KEY', cx, cy - 10);

  ctx.fillStyle = C.amber;
  ctx.font = 'bold 18px Inter';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(selected, cx, cy + 8);
}

function _arcPath(cx, cy, r1, r2, a0, a1) {
  const path = new Path2D();
  path.moveTo(cx + r2 * Math.cos(a0), cy + r2 * Math.sin(a0));
  path.arc(cx, cy, r2, a0, a1);
  path.lineTo(cx + r1 * Math.cos(a1), cy + r1 * Math.sin(a1));
  path.arc(cx, cy, r1, a1, a0, true);
  path.closePath();
  return path;
}

function _drawSegment(ctx, cx, cy, r1, r2, a0, a1, label, isMinor, isSel, isNeigh) {
  const path = _arcPath(cx, cy, r1, r2, a0, a1);
  ctx.fillStyle = isSel   ? '#2A2206'
                : isNeigh ? 'rgba(232,168,56,.12)'
                : isMinor ? '#161616'
                : '#1E1E1E';
  ctx.fill(path);
  ctx.strokeStyle = C.border; ctx.lineWidth = 0.8; ctx.stroke(path);

  const mid = (r1 + r2) / 2;
  const am = a0 + (a1 - a0) / 2;
  const tx = cx + mid * Math.cos(am);
  const ty = cy + mid * Math.sin(am);
  ctx.fillStyle = isSel ? C.amber : (isMinor ? C.muted : C.cream);
  ctx.font = `${isSel ? '700' : '500'} ${isMinor ? 9 : 11}px Inter`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, tx, ty);
}

export function cofHitTest(x, y, kMajors, kMinors) {
  const cx = COF_SIZE / 2, cy = COF_SIZE / 2;
  const dx = x - cx, dy = y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist > R_OUTER || dist < R_INNER) return null;
  const N = 12, seg = (Math.PI * 2) / N;
  let angle = Math.atan2(dy, dx) + Math.PI / 2;
  if (angle < 0) angle += Math.PI * 2;
  const idx = Math.floor(((angle + seg / 2) / seg)) % N;
  return dist >= R_MID ? kMajors[idx] : kMinors[idx];
}

export { COF_SIZE };
