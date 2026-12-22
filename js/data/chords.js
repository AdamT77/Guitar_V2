// Chord voicings — frets/fingers: string6..string1 (low E → high E)
// -1 = muted, 0 = open
import { kTuning, pcIndex } from './music.js';

export const kChordRoots = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
export const kChordTypes  = ['maj','min','7','maj7','min7','dim','aug','sus2','sus4','add9','9','6','m6'];
export const kTypeLabel   = {
  'maj':'maj','min':'min','7':'7','maj7':'maj7','min7':'min7',
  'dim':'dim','aug':'aug','sus2':'sus2','sus4':'sus4',
  'add9':'add9','9':'9','6':'6','m6':'m6',
};

const _open = {
  'Cmaj':  {frets:[-1,3,2,0,1,0], fingers:[0,3,2,0,1,0]},
  'Dmaj':  {frets:[-1,-1,0,2,3,2], fingers:[0,0,0,1,3,2]},
  'Emaj':  {frets:[0,2,2,1,0,0],   fingers:[0,2,3,1,0,0]},
  'Gmaj':  {frets:[3,2,0,0,0,3],   fingers:[2,1,0,0,0,3]},
  'Amaj':  {frets:[-1,0,2,2,2,0],  fingers:[0,0,1,2,3,0]},
  'Amin':  {frets:[-1,0,2,2,1,0],  fingers:[0,0,2,3,1,0]},
  'Emin':  {frets:[0,2,2,0,0,0],   fingers:[0,2,3,0,0,0]},
  'Dmin':  {frets:[-1,-1,0,2,3,1], fingers:[0,0,0,2,3,1]},
  'A7':    {frets:[-1,0,2,0,2,0],  fingers:[0,0,2,0,3,0]},
  'D7':    {frets:[-1,-1,0,2,1,2], fingers:[0,0,0,3,1,2]},
  'E7':    {frets:[0,2,0,1,0,0],   fingers:[0,2,0,1,0,0]},
  'G7':    {frets:[3,2,0,0,0,1],   fingers:[3,2,0,0,0,1]},
  'C7':    {frets:[-1,3,2,3,1,0],  fingers:[0,3,2,4,1,0]},
  'B7':    {frets:[-1,2,1,2,0,2],  fingers:[0,2,1,3,0,4]},
  'Cmaj7': {frets:[-1,3,2,0,0,0],  fingers:[0,3,2,0,0,0]},
  'Dmaj7': {frets:[-1,-1,0,2,2,2], fingers:[0,0,0,1,1,1]},
  'Fmaj7': {frets:[-1,-1,3,2,1,0], fingers:[0,0,3,2,1,0]},
  'Gmaj7': {frets:[3,2,0,0,0,2],   fingers:[3,2,0,0,0,1]},
  'Amaj7': {frets:[-1,0,2,1,2,0],  fingers:[0,0,2,1,3,0]},
  'Emaj7': {frets:[0,2,1,1,0,0],   fingers:[0,3,1,2,0,0]},
  'Emin7': {frets:[0,2,0,0,0,0],   fingers:[0,2,0,0,0,0]},
  'Amin7': {frets:[-1,0,2,0,1,0],  fingers:[0,0,2,0,1,0]},
  'Dmin7': {frets:[-1,-1,0,2,1,1], fingers:[0,0,0,2,1,1]},
  'Asus2': {frets:[-1,0,2,2,0,0],  fingers:[0,0,1,2,0,0]},
  'Dsus2': {frets:[-1,-1,0,2,3,0], fingers:[0,0,0,1,2,0]},
  'Esus4': {frets:[0,2,2,2,0,0],   fingers:[0,1,2,3,0,0]},
  'Asus4': {frets:[-1,0,2,2,3,0],  fingers:[0,0,1,2,3,0]},
  'Dsus4': {frets:[-1,-1,0,2,3,3], fingers:[0,0,0,1,3,4]},
  'Cadd9': {frets:[-1,3,2,0,3,0],  fingers:[0,3,2,0,4,0]},
  'Dadd9': {frets:[-1,5,4,2,3,0],  fingers:[0,4,3,1,2,0]},
  'Gadd9': {frets:[3,2,0,2,0,3],   fingers:[2,1,0,3,0,4]},
  'Aadd9': {frets:[-1,0,2,4,2,0],  fingers:[0,0,1,4,2,0]},
  'C6':    {frets:[-1,3,2,2,1,0],  fingers:[0,3,2,1,1,0]},
  'A6':    {frets:[-1,0,2,2,2,2],  fingers:[0,0,1,1,1,1]},
  'Am6':   {frets:[-1,0,2,2,1,2],  fingers:[0,0,2,3,1,4]},
};

const _eShape = {
  'maj':  {off:[0,2,2,1,0,0], fingers:[1,3,4,2,1,1]},
  'min':  {off:[0,2,2,0,0,0], fingers:[1,3,4,1,1,1]},
  '7':    {off:[0,2,0,1,0,0], fingers:[1,3,1,2,1,1]},
  'maj7': {off:[0,2,1,1,0,0], fingers:[1,3,2,1,1,1]},
  'min7': {off:[0,2,0,0,0,0], fingers:[1,3,1,1,1,1]},
  'sus4': {off:[0,2,2,2,0,0], fingers:[1,2,3,4,1,1]},
  '9':    {off:[0,2,0,1,0,2], fingers:[1,3,1,2,1,4]},
};
const _aShape = {
  'maj':  {off:[-1,0,2,2,2,0], fingers:[0,1,3,3,3,1]},
  'min':  {off:[-1,0,2,2,1,0], fingers:[0,1,3,4,2,1]},
  '7':    {off:[-1,0,2,0,2,0], fingers:[0,1,3,1,4,1]},
  'maj7': {off:[-1,0,2,1,2,0], fingers:[0,1,3,2,4,1]},
  'min7': {off:[-1,0,2,0,1,0], fingers:[0,1,3,1,2,1]},
  'sus2': {off:[-1,0,2,2,0,0], fingers:[0,1,3,4,1,1]},
  'sus4': {off:[-1,0,2,2,3,0], fingers:[0,1,2,3,4,1]},
  'dim':  {off:[-1,0,1,2,1,-1],fingers:[0,1,2,4,3,0]},
  'aug':  {off:[-1,0,3,2,2,1], fingers:[0,1,4,2,3,1]},
  'add9': {off:[-1,0,2,4,2,0], fingers:[0,1,2,4,3,1]},
  '6':    {off:[-1,0,2,2,2,2], fingers:[0,1,3,3,3,3]},
  'm6':   {off:[-1,0,2,2,1,2], fingers:[0,1,3,3,2,4]},
};

function buildFromTemplate(rootStringIdx, rootPc, tpl) {
  const open = kTuning[rootStringIdx];
  let barre = ((rootPc - open) % 12 + 12) % 12;
  if (barre === 0) barre = 12;
  if (barre > 11) barre -= 12;
  if (barre < 1) barre += 12;
  const frets = tpl.off.map(o => o < 0 ? -1 : o + barre);
  return { frets, fingers: [...tpl.fingers], base: barre };
}

// Return all distinct voicings for a chord: open (if available) + E-shape barre + A-shape barre
export function getAllVoicings(root, type) {
  const rootPc = pcIndex(root);
  const voicings = [];

  // 1. Open position
  const openKey = root + type;
  if (_open[openKey]) {
    const v = _open[openKey];
    voicings.push({ label: 'Open', frets: [...v.frets], fingers: [...v.fingers], base: 0 });
  }

  // 2. E-shape barre (rooted on string 6)
  if (_eShape[type]) {
    const v = buildFromTemplate(0, rootPc, _eShape[type]);
    voicings.push({ label: `E-shape · ${v.base}fr`, ...v });
  }

  // 3. A-shape barre (rooted on string 5)
  if (_aShape[type]) {
    const v = buildFromTemplate(1, rootPc, _aShape[type]);
    voicings.push({ label: `A-shape · ${v.base}fr`, ...v });
  }

  // Fallback
  if (!voicings.length) {
    voicings.push({ label: 'Standard', ...getVoicing(root, type) });
  }
  return voicings;
}

export function getVoicing(root, type) {
  const key = root + type;
  if (_open[key]) {
    const v = _open[key];
    return { frets: [...v.frets], fingers: [...v.fingers], base: 0 };
  }
  const rootPc = pcIndex(root);
  let tpl, stringIdx;
  if (type === 'dim' || type === 'aug') {
    tpl = _aShape[type]; stringIdx = 1;
  } else if (type === 'sus2') {
    tpl = _aShape['sus2']; stringIdx = 1;
  } else {
    const eT = _eShape[type], aT = _aShape[type];
    const eB = (((rootPc - kTuning[0]) % 12) + 12) % 12 || 12;
    const aB = (((rootPc - kTuning[1]) % 12) + 12) % 12 || 12;
    if (eT && (!aT || eB <= aB)) { tpl = eT; stringIdx = 0; }
    else { tpl = aT; stringIdx = 1; }
  }
  if (!tpl) return { frets:[-1,-1,-1,-1,-1,-1], fingers:[0,0,0,0,0,0], base:0 };
  return buildFromTemplate(stringIdx, rootPc, tpl);
}
