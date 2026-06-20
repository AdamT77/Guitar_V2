// Practice routine definitions — no DOM references

export const kRoutines = [
  {
    id: 'beginner',
    label: 'Beginner',
    duration: 30,
    steps: [
      { name: 'Spider walk warm-up',         desc: 'Fingers 1-2-3-4 ascending then descending each string. Slow and clean.',  seconds: 300, bpm: 60 },
      { name: '60-second chord changes',     desc: 'Set a timer. Count how many clean Am → E changes you make per minute.',   seconds: 600, bpm: null },
      { name: 'Metronome strumming',         desc: 'Down-up pattern, 4/4. Keep the upstroke light. Stay locked to the click.', seconds: 600, bpm: 60 },
      { name: 'Play something you enjoy',    desc: 'Apply today\'s practice to a riff or song you love. No rules.',            seconds: 300, bpm: null },
    ],
  },
  {
    id: 'intermediate',
    label: 'Intermediate',
    duration: 30,
    steps: [
      { name: 'Barre chord shifts E↔A shape', desc: 'Bm (E-shape, fret 7) → Bm (A-shape, fret 2). 8 reps per position change.', seconds: 600, bpm: 80 },
      { name: 'CAGED walk',                   desc: 'Pick one chord (e.g. G). Play all 5 CAGED positions ascending the neck.',  seconds: 600, bpm: null },
      { name: 'Circle of fifths transposition',desc: 'Take a II-V-I in C, then play it in G, D, A, E. Use the CoF tool.',      seconds: 600, bpm: 100 },
    ],
  },
  {
    id: 'advanced',
    label: 'Advanced',
    duration: 60,
    steps: [
      { name: 'Extended harmony progressions', desc: 'Cmaj9 → Am9 → Dm9 → G13. Keep voice leading smooth.',                   seconds: 900,  bpm: 90 },
      { name: 'Modal mapping over a drone',    desc: 'Hold a D pedal. Improvise through D Dorian, D Phrygian, D Mixolydian.', seconds: 900,  bpm: null },
      { name: 'Economy picking arpeggios',     desc: 'Sweep/economy pick Am, C, G, E arpeggios across 4 strings.',            seconds: 1200, bpm: 100 },
      { name: 'Transcribe by ear',             desc: 'Pick 8 bars of a solo you love. Figure it out note by note, no tab.',   seconds: 600,  bpm: null },
    ],
  },
  {
    id: 'expert',
    label: 'Expert',
    duration: 60,
    steps: [
      { name: 'Chord-tone targeting',          desc: 'Play over a jazz standard. Land on chord tones on beats 1 and 3.',      seconds: 900,  bpm: 120 },
      { name: 'Polyrhythm drills',             desc: '3-against-4: tap foot in 4/4, play triplets in your picking hand.',     seconds: 600,  bpm: 80 },
      { name: 'Polyphonic independence',       desc: 'Simultaneously finger-pick bass, comping chords, and melody.',          seconds: 900,  bpm: null },
      { name: 'Exotic scale modulation',       desc: 'Improvise starting in A Phrygian dominant, resolve to A harmonic min.', seconds: 1200, bpm: 100 },
    ],
  },
];
