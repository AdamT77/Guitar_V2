// Circle of Fifths data — no DOM references
import { scaleNotes, scalePCs } from './music.js';

export const kMajors = ['C','G','D','A','E','B','F#','Db','Ab','Eb','Bb','F'];
export const kMinors = ['Am','Em','Bm','F#m','C#m','G#m','Ebm','Bbm','Fm','Cm','Gm','Dm'];

// Enharmonic display pairs (what to show on wheel for the split segments)
export const kEnharmonic = { 'F#': 'Gb', 'Db': 'C#', 'Ebm': 'D#m', 'G#m': 'Abm' };

const kSig = {
  'C':0,'G':1,'D':2,'A':3,'E':4,'B':5,'F#':6,
  'Db':-5,'Ab':-4,'Eb':-3,'Bb':-2,'F':-1,
};
const kMinorSig = {
  'Am':0,'Em':1,'Bm':2,'F#m':3,'C#m':4,'G#m':5,'Ebm':-6,
  'Bbm':-5,'Fm':-4,'Cm':-3,'Gm':-2,'Dm':-1,
};

const _sharpOrder = ['F#','C#','G#','D#','A#','E#','B#'];
const _flatOrder  = ['Bb','Eb','Ab','Db','Gb','Cb','Fb'];

const _majNumerals = ['I','ii','iii','IV','V','vi','vii°'];
const _minNumerals = ['i','ii°','III','iv','v','VI','VII'];
const _majQualities = ['','m','m','','','m','dim'];
const _minQualities = ['m','dim','','m','m','',''];

export function sigText(count) {
  if (count === 0) return 'No sharps or flats';
  if (count > 0) {
    const list = _sharpOrder.slice(0, count).join('  ');
    return `${count} ${count === 1 ? 'sharp' : 'sharps'} — ${list}`;
  }
  const n = -count;
  const list = _flatOrder.slice(0, n).join('  ');
  return `${n} ${n === 1 ? 'flat' : 'flats'} — ${list}`;
}

export function diatonic(root, isMinor) {
  const type = isMinor ? 'natural minor' : 'major';
  const cleanRoot = root.replace('m', '');
  const notes = scaleNotes(cleanRoot, type);
  const nums  = isMinor ? _minNumerals  : _majNumerals;
  const quals = isMinor ? _minQualities : _majQualities;
  return notes.map((n, i) => ({ numeral: nums[i], name: n + quals[i] }));
}

// Triads built on each degree of any 7-note scale, from the scale's own notes
export function scaleTriads(root, type) {
  const notes = scaleNotes(root, type), pcs = scalePCs(root, type);
  const quals = { '4,7':'', '3,7':'m', '3,6':'dim', '4,8':'aug' };
  return notes.map((n, i) => {
    const above = k => (pcs[(i + k) % 7] - pcs[i] + 12) % 12;
    const qual = quals[[above(2), above(4)]];
    const numeral = _majNumerals[i].replace('°', '');
    return {
      numeral: { '':numeral.toUpperCase(), 'm':numeral.toLowerCase(), 'dim':numeral.toLowerCase() + '°', 'aug':numeral.toUpperCase() + '+' }[qual],
      name: n + qual,
    };
  });
}

export function keyInfo(label) {
  const isMinor = label.endsWith('m');
  const sig = isMinor ? (kMinorSig[label] ?? 0) : (kSig[label] ?? 0);
  return {
    label,
    isMinor,
    sig,
    sigText: sigText(sig),
    chords: diatonic(label, isMinor),
  };
}

// Return the 6 keys adjacent on the wheel to a given key (for "figure out a song" mode)
export function neighbourKeys(label) {
  const isMinor = label.endsWith('m');
  const arr = isMinor ? kMinors : kMajors;
  const idx = arr.indexOf(label);
  if (idx === -1) return [];
  const n = arr.length;
  return [
    arr[(idx - 1 + n) % n],
    arr[idx],
    arr[(idx + 1) % n],
    // relative major/minor pair
    isMinor ? kMajors[idx] : kMinors[idx],
  ];
}
