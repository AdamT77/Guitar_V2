// Core music theory engine — no DOM references
export const kSharp = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
export const kFlat  = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];

// Standard tuning low→high: E A D G B E (semitone offset from C)
export const kTuning = [4, 9, 2, 7, 11, 4];

export const kScaleSteps = {
  'major':            [2,2,1,2,2,2,1],
  'natural minor':    [2,1,2,2,1,2,2],
  'harmonic minor':   [2,1,2,2,1,3,1],
  'melodic minor':    [2,1,2,2,2,2,1],
  'pentatonic major': [2,2,3,2,3],
  'pentatonic minor': [3,2,2,3,2],
  'blues':            [3,2,1,1,3,2],
  'dorian':           [2,1,2,2,2,1,2],
  'phrygian':         [1,2,2,2,1,2,2],
  'lydian':           [2,2,2,1,2,2,1],
  'mixolydian':       [2,2,1,2,2,1,2],
  'aeolian':          [2,1,2,2,1,2,2],
  'locrian':          [1,2,2,1,2,2,2],
  'ionian':           [2,2,1,2,2,2,1],
  'whole tone':       [2,2,2,2,2,2],
  'diminished':       [2,1,2,1,2,1,2,1],
};

export const kScaleFormulaText = {
  'major':            'W – W – H – W – W – W – H',
  'natural minor':    'W – H – W – W – H – W – W',
  'harmonic minor':   'W – H – W – W – H – A2 – H',
  'melodic minor':    'W – H – W – W – W – W – H',
  'pentatonic major': 'W – W – m3 – W – m3',
  'pentatonic minor': 'm3 – W – W – m3 – W',
  'blues':            'm3 – W – H – H – m3 – W',
  'dorian':           'W – H – W – W – W – H – W',
  'phrygian':         'H – W – W – W – H – W – W',
  'lydian':           'W – W – W – H – W – W – H',
  'mixolydian':       'W – W – H – W – W – H – W',
  'aeolian':          'W – H – W – W – H – W – W',
  'locrian':          'H – W – W – H – W – W – W',
  'whole tone':       'W – W – W – W – W – W',
  'diminished':       'W – H – W – H – W – H – W – H',
};

export const kChordIntervals = {
  'maj':  [0,4,7],
  'min':  [0,3,7],
  'dim':  [0,3,6],
  'aug':  [0,4,8],
  '7':    [0,4,7,10],
  'maj7': [0,4,7,11],
  'min7': [0,3,7,10],
  'sus2': [0,2,7],
  'sus4': [0,5,7],
  '9':    [0,4,7,10,14],
  'maj9': [0,4,7,11,14],
  'min9': [0,3,7,10,14],
  'add9': [0,4,7,14],
  '6':    [0,4,7,9],
  'm6':   [0,3,7,9],
};

const kFlatKeys = ['F','Bb','Eb','Ab','Db','Gb','Cb','Dm','Gm','Cm','Fm','Bbm','Ebm'];

export function pcIndex(note) {
  let i = kSharp.indexOf(note);
  if (i >= 0) return i;
  return kFlat.indexOf(note);
}

export function noteName(pc, useFlats) {
  pc = ((pc % 12) + 12) % 12;
  return useFlats ? kFlat[pc] : kSharp[pc];
}

export function usesFlats(root) {
  return kFlatKeys.includes(root) || root.includes('b');
}

export function scalePCs(root, type) {
  const steps = kScaleSteps[type] ?? kScaleSteps['major'];
  const start = pcIndex(root);
  const out = [start];
  let cur = start;
  for (let i = 0; i < steps.length - 1; i++) {
    cur += steps[i];
    out.push(cur % 12);
  }
  return out;
}

export function scaleNotes(root, type) {
  const flats = usesFlats(root);
  return scalePCs(root, type).map(pc => noteName(pc, flats));
}

export function chordNotes(root, type) {
  const ivals = kChordIntervals[type] ?? kChordIntervals['maj'];
  const start = pcIndex(root);
  const flats = usesFlats(root);
  return ivals.map(iv => noteName(start + iv, flats));
}

// Returns 6 rows (string 0=low E .. 5=high E), each with notes in scale
export function scaleFretboard(root, type, frets = 12) {
  const pcs = scalePCs(root, type);
  const rootPc = pcIndex(root);
  const flats = usesFlats(root);
  return kTuning.map(open => {
    const row = [];
    for (let f = 0; f <= frets; f++) {
      const pc = (open + f) % 12;
      if (pcs.includes(pc)) {
        row.push({ fret: f, note: noteName(pc, flats), isRoot: pc === rootPc });
      }
    }
    return row;
  });
}

export const kIntervalNames = [
  'Unison','m2','M2','m3','M3','P4','Tritone','P5','m6','M6','m7','M7','Octave'
];

export function intervalSemitones(name) {
  return kIntervalNames.indexOf(name);
}
