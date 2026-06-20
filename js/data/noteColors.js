// Pitch-class colors for the Interactive Fretboard.
// Index 0=C, 1=C#/Db, ... 11=B — each note has one fixed color.
export const kPcColors = [
  '#E85454', // C
  '#E8793A', // C#/Db
  '#E8A838', // D
  '#C8C030', // D#/Eb
  '#7DC850', // E
  '#38B878', // F
  '#3CB8C8', // F#/Gb
  '#3472DC', // G
  '#7048C8', // G#/Ab
  '#B040C0', // A
  '#DC3878', // A#/Bb
  '#DC3848', // B
];

// Map every common note name to its pitch-class index (0-11)
const _nameToPC = {
  'C':  0,
  'C#': 1, 'Db': 1,
  'D':  2,
  'D#': 3, 'Eb': 3,
  'E':  4,
  'F':  5,
  'F#': 6, 'Gb': 6,
  'G':  7,
  'G#': 8, 'Ab': 8,
  'A':  9,
  'A#': 10, 'Bb': 10,
  'B':  11,
};

/**
 * Return the hex color for a note name (e.g. "C", "F#", "Bb").
 * Falls back to '#888580' for unknown names.
 */
export function noteColor(noteNameStr) {
  const pc = _nameToPC[noteNameStr];
  if (pc === undefined) return '#888580';
  return kPcColors[pc];
}
