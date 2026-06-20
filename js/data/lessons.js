// Full 4-phase curriculum — no DOM references
// Body uses tokens: [[scale:R:T]], [[chord:R:T]], [[tab:...]]

function _build() {
  return _raw.map(ph => ({
    ...ph,
    sections: ph.sections.map(sec => ({
      ...sec,
      lessons: sec.lessons.map((l, li) => ({
        ...l,
        id:        `${sec.id}_${li}`,
        sectionId: sec.id,
        phaseId:   ph.id,
        index:     li,
      })),
    })),
  }));
}

const _raw = [
  // ══════════════════════════════════════════════════════════════
  // PHASE 0 — MUSIC THEORY FOUNDATIONS (ported from v1 Flutter app)
  // ══════════════════════════════════════════════════════════════
  {
    id: 'theory', label: 'Music Theory', subtitle: 'Foundations of Harmony & the Fretboard',
    sections: [
      {
        id: 'th_notes', name: 'Notes',
        lessons: [
          {
            title: 'The musical alphabet',
            eyebrow: 'Theory · Notes',
            body: `<p>All of Western music is built from just <strong>seven letter names</strong>: A, B, C, D, E, F and G. After G the alphabet starts over at A, so the names cycle endlessly: …E F G A B C D E F G…</p>
<p>Each time you return to the same letter you have travelled one <strong>octave</strong> — the note sounds higher or lower but has the same character. That is why a low E string and the thin high E string share a name.</p>
<h3>Why only seven?</h3>
<p>These seven notes form the <strong>natural notes</strong> — the white keys on a piano. Everything else (the sharps and flats we meet next) sits between them. Learn this cycle cold, in both directions, because every scale, chord and interval is measured against it.</p>
<ul>
<li>Forwards: A → B → C → D → E → F → G → A</li>
<li>Backwards: A → G → F → E → D → C → B → A</li>
</ul>`,
            takeaways: [
              'Music uses only seven letter names, A through G, then repeats.',
              'Returning to the same letter higher or lower is an octave.',
              'The seven naturals are your reference for everything else.',
            ],
          },
          {
            title: 'Sharps, flats and enharmonics',
            eyebrow: 'Theory · Notes',
            body: `<p>Between most of the natural notes there is a hidden note — a <strong>semitone</strong> (one fret) higher or lower. A <strong>sharp (♯)</strong> raises a note by a semitone; a <strong>flat (♭)</strong> lowers it by a semitone.</p>
<p>So the note between A and B can be called <strong>A♯</strong> (A raised) or <strong>B♭</strong> (B lowered). Same pitch, two names — these are <strong>enharmonic equivalents</strong>. Which name you use depends on the key you are in.</p>
<h3>The two natural half-steps</h3>
<p>There is <em>no</em> note between <strong>E and F</strong>, and none between <strong>B and C</strong>. These pairs are already only a semitone apart. Memorise this — it is the single most useful fact on the fretboard.</p>
<p class="mono">C · C♯/D♭ · D · D♯/E♭ · E · F · F♯/G♭ · G · G♯/A♭ · A · A♯/B♭ · B · C</p>`,
            takeaways: [
              'A sharp raises by one fret; a flat lowers by one fret.',
              'A♯ and B♭ are the same pitch — enharmonic equivalents.',
              'E–F and B–C have no note between them (natural half-steps).',
            ],
          },
          {
            title: 'Notes on the fretboard — string by string',
            eyebrow: 'Theory · Notes',
            body: `<p>In standard tuning the six open strings, from the thickest (6th) to the thinnest (1st), are <strong>E A D G B E</strong>. A common phrase to remember them is <em>"Eat A Dead Grasshopper Before Everything"</em>.</p>
<p>Every fret you move toward the body raises the pitch by one semitone. So on the low E string: open = E, fret 1 = F (remember, no note between E and F!), fret 2 = F♯, fret 3 = G, and so on.</p>
<h3>Walk each string</h3>
<p>Practise naming notes one string at a time, out loud, using the natural half-steps as checkpoints. The <strong>12th fret</strong> always repeats the open string an octave higher — a built-in landmark.</p>
[[tab:e|--0--1--2--3--4--5--  E F F# G G# A
B|--0--1--2--3--  B C C# D
G|--0--1--2--  G G# A
D|--0--1--2--  D D# E
A|--0--1--2--  A A# B
E|--0--1--2--  E F F#]]`,
            takeaways: [
              'Open strings low-to-high are E A D G B E.',
              'Each fret toward the body is one semitone higher.',
              'The 12th fret repeats the open string one octave up.',
            ],
          },
          {
            title: 'Octaves and the octave pattern',
            eyebrow: 'Theory · Notes',
            body: `<p>An <strong>octave</strong> is the same note twelve semitones away. On guitar, octaves form fixed visual shapes you can slide anywhere — a fast way to find notes without naming every fret.</p>
<h3>The two main octave shapes</h3>
<ul>
<li><strong>6th → 4th string:</strong> up two strings and <em>across two frets</em>. The note on the D string is one octave above the same finger position two frets back on the low E string.</li>
<li><strong>5th → 3rd string:</strong> same shape — up two strings, across two frets.</li>
</ul>
<p>Because the B string is tuned a little differently, shapes that cross it shift by one fret: the <strong>4th → 2nd</strong> and <strong>3rd → 1st</strong> octaves are up two strings and <em>across three frets</em>.</p>
<p>Pick any note, add its octave shape, and you instantly know a second location for that note. Chain them to map a single note all over the neck.</p>`,
            takeaways: [
              'An octave is the same note, twelve semitones apart.',
              'Strings 6→4 and 5→3: up two strings, across two frets.',
              'Crossing the B string adds one fret to the shape.',
            ],
          },
          {
            title: 'Finding any note on the fretboard',
            eyebrow: 'Theory · Notes',
            body: `<p>You do not need to memorise all 72 note positions individually. Combine three tools you already have:</p>
<ul>
<li><strong>String anchors:</strong> know the open-string names and their 12th-fret repeats.</li>
<li><strong>Natural half-steps:</strong> E–F and B–C let you count quickly.</li>
<li><strong>Octave shapes:</strong> jump from a known note to its twin elsewhere.</li>
</ul>
<h3>Landmark frets</h3>
<p>The inlay dots at frets <strong>3, 5, 7, 9 and 12</strong> are reference points. For example, the 5th fret of one string usually equals the next open string up (the basis of tuning) — except the G→B pair, which matches at the 4th fret.</p>
<p>Drill: name a random note, then find every place it lives on the neck within twelve frets using octave shapes. Speed comes from pattern recognition, not rote memory.</p>`,
            takeaways: [
              'Combine string anchors, half-steps and octave shapes.',
              'Inlay dots at 3-5-7-9-12 are navigation landmarks.',
              'Find one note everywhere using octave shapes, not memorisation.',
            ],
          },
        ],
      },
      {
        id: 'th_scales', name: 'Scales',
        lessons: [
          {
            title: 'What is a scale',
            eyebrow: 'Theory · Scales',
            body: `<p>A <strong>scale</strong> is an ordered set of notes spanning an octave, chosen by a fixed pattern of steps. The scale supplies the "alphabet" a piece of music draws its melodies and chords from.</p>
<p>Scales are defined by the <strong>intervals between consecutive notes</strong> — whole steps (W, two frets) and half steps (H, one fret). Start that step-pattern on any note and you get the same flavour of scale in a new key.</p>
<p>Because the pattern is movable, learning <em>one</em> scale shape teaches you all twelve keys of that scale. That is the great efficiency of the guitar.</p>`,
            takeaways: [
              'A scale is a set of notes built by a fixed step pattern.',
              'Steps are whole (two frets) or half (one fret).',
              'Move the pattern to a new root to change key.',
            ],
          },
          {
            title: 'The major scale — whole and half steps',
            eyebrow: 'Theory · Scales',
            body: `<p>The <strong>major scale</strong> is the foundation of Western harmony. Its step pattern is:</p>
<p class="formula">W – W – H – W – W – W – H</p>
<p>Starting on C and following the pattern gives <strong>C D E F G A B C</strong> — all natural notes, no sharps or flats. That is why C major is everyone's first key.</p>
<p>Here is C major mapped across the neck. Amber dots are the root (C); cream dots are the other scale tones:</p>
[[scale:C:major]]
<p>Sing it as "do re mi fa sol la ti do". The bright, resolved sound you hear is the major scale's signature.</p>`,
            takeaways: [
              'Major scale pattern: W W H W W W H.',
              'C major uses only natural notes: C D E F G A B.',
              'It is the reference scale for naming everything else.',
            ],
          },
          {
            title: 'The natural minor scale',
            eyebrow: 'Theory · Scales',
            body: `<p>The <strong>natural minor</strong> scale has a darker, more melancholic colour. Its pattern is:</p>
<p class="formula">W – H – W – W – H – W – W</p>
<p>Starting on A gives <strong>A B C D E F G A</strong> — again all naturals. A natural minor and C major contain the <em>same</em> seven notes; they are <strong>relative</strong> keys, differing only in which note feels like "home".</p>
[[scale:A:natural minor]]
<p>Compared to major, natural minor flattens the 3rd, 6th and 7th degrees. That lowered third is what your ear hears as "minor".</p>`,
            takeaways: [
              'Natural minor pattern: W H W W H W W.',
              'A minor and C major share the same notes (relative keys).',
              'Minor flattens the 3rd, 6th and 7th versus major.',
            ],
          },
          {
            title: 'Major and minor pentatonic',
            eyebrow: 'Theory · Scales',
            body: `<p><strong>Pentatonic</strong> means five notes. By removing the two notes most likely to clash, pentatonic scales become incredibly forgiving — a favourite for soloing in rock, blues and pop.</p>
<p><strong>Minor pentatonic</strong> removes the 2nd and 6th from natural minor. A minor pentatonic = <strong>A C D E G</strong>:</p>
[[scale:A:pentatonic minor]]
<p><strong>Major pentatonic</strong> removes the 4th and 7th from the major scale. C major pentatonic = <strong>C D E G A</strong>. Like the full scales, they are relative — A minor pentatonic and C major pentatonic share all five notes.</p>`,
            takeaways: [
              'Pentatonic scales have five notes.',
              'Minor pentatonic: 1 ♭3 4 5 ♭7 (A C D E G).',
              'Major and relative-minor pentatonics share the same five notes.',
            ],
          },
          {
            title: 'The blues scale',
            eyebrow: 'Theory · Scales',
            body: `<p>The <strong>blues scale</strong> is the minor pentatonic with one extra note added: the <strong>♭5</strong>, often called the "blue note". This chromatic passing tone gives the scale its gritty, vocal tension.</p>
<p>A blues scale = <strong>A C D E♭ E G</strong> — six notes:</p>
[[scale:A:blues]]
<p>The blue note is rarely landed on; it is brushed through on the way between the 4th and 5th. Bend into it, slide off it, and you get that classic crying blues phrasing.</p>`,
            takeaways: [
              'Blues scale = minor pentatonic + ♭5 ("blue note").',
              'A blues: A C D E♭ E G.',
              'Treat the ♭5 as a passing tone, not a resting note.',
            ],
          },
          {
            title: 'Scale patterns across the fretboard',
            eyebrow: 'Theory · Scales',
            body: `<p>A scale exists everywhere on the neck, but we learn it in <strong>movable boxes</strong> — finger patterns that cover a few frets at a time. The five pentatonic boxes interlock to cover the entire fretboard.</p>
<h3>Connect, don't isolate</h3>
<p>Most players start with pentatonic "box 1", rooted on the 6th string. The goal is to link adjacent boxes so you can flow across the neck instead of being trapped in one position.</p>
<p>Practise three ways: (1) ascend and descend each box cleanly, (2) shift between two neighbouring boxes on a single string, (3) play the same lick in every box. Patterns become music once you can move freely between them.</p>
[[scale:G:pentatonic minor]]`,
            takeaways: [
              'Scales are learned as movable boxes covering a few frets.',
              'The five pentatonic boxes interlock across the whole neck.',
              'Practise linking adjacent boxes, not just isolated shapes.',
            ],
          },
        ],
      },
      {
        id: 'th_chords', name: 'Chords',
        lessons: [
          {
            title: 'What is a chord — triads explained',
            eyebrow: 'Theory · Chords',
            body: `<p>A <strong>chord</strong> is three or more notes sounded together. The most basic chord is the <strong>triad</strong>: three notes stacked in thirds — a <strong>root</strong>, a <strong>third</strong> and a <strong>fifth</strong>.</p>
<p>Take the major scale and pick every other note from the root: C (1), E (3), G (5). That is a C major triad. Stack thirds from any scale degree and you get that key's chords.</p>
[[chord:C:maj]]
<p>The root names the chord, the third decides major or minor, and the fifth adds stability. Master triads and every bigger chord becomes "a triad plus extras".</p>`,
            takeaways: [
              'A triad is three notes: root, third and fifth.',
              'Build it by stacking thirds from a scale (1-3-5).',
              'Bigger chords are triads with notes added on top.',
            ],
          },
          {
            title: 'Major and minor chords',
            eyebrow: 'Theory · Chords',
            body: `<p>The difference between a major and a minor chord is a single note: the <strong>third</strong>.</p>
<ul>
<li><strong>Major triad</strong> = root + <strong>major third</strong> (4 semitones) + perfect fifth (7). Bright, happy.</li>
<li><strong>Minor triad</strong> = root + <strong>minor third</strong> (3 semitones) + perfect fifth (7). Dark, sad.</li>
</ul>
<p>Compare C major (C E G) with C minor (C E♭ G). Only the middle note moves down one fret, yet the whole mood flips.</p>
[[chord:A:min]]
<p>On guitar, that one-finger difference is why moving between an open E and Em, or A and Am, is so easy — you are just lifting or adding the third.</p>`,
            takeaways: [
              'The third alone decides major vs minor.',
              'Major third = 4 semitones; minor third = 3 semitones.',
              'Lowering the third by one fret turns major into minor.',
            ],
          },
          {
            title: 'Diminished and augmented',
            eyebrow: 'Theory · Chords',
            body: `<p>Beyond major and minor, two more triads alter the <strong>fifth</strong> to create tension.</p>
<ul>
<li><strong>Diminished</strong> = root + minor third + <strong>diminished fifth</strong> (♭5). Two minor thirds stacked. Tense, unstable, wants to resolve.</li>
<li><strong>Augmented</strong> = root + major third + <strong>augmented fifth</strong> (♯5). Two major thirds stacked. Dreamlike, suspended.</li>
</ul>
[[chord:B:dim]]
<p>Diminished chords appear naturally on the 7th degree of a major key (B° in C major) and pull strongly back to the tonic. Augmented chords are rarer, used as colourful passing chords.</p>`,
            takeaways: [
              'Diminished = minor third + ♭5 (two stacked minor thirds).',
              'Augmented = major third + ♯5 (two stacked major thirds).',
              'Both are tense chords that want to resolve.',
            ],
          },
          {
            title: '7th chords',
            eyebrow: 'Theory · Chords',
            body: `<p>Add a fourth note — a <strong>seventh</strong> above the root — to a triad and you get a richer, jazzier chord. Three common flavours:</p>
<ul>
<li><strong>Dominant 7 (e.g. G7):</strong> major triad + ♭7. Bluesy, restless, the engine of resolution.</li>
<li><strong>Major 7 (e.g. Cmaj7):</strong> major triad + major 7. Lush and dreamy.</li>
<li><strong>Minor 7 (e.g. Am7):</strong> minor triad + ♭7. Smooth and mellow.</li>
</ul>
[[chord:G:7]]
<p>The dominant 7 is special: its tense tritone (between the 3rd and ♭7) drives the strong V→I cadence at the heart of countless songs.</p>`,
            takeaways: [
              'A 7th chord is a triad plus a seventh.',
              'Dom7 = major + ♭7; maj7 = major + 7; min7 = minor + ♭7.',
              'The dominant 7 creates pull toward the tonic.',
            ],
          },
          {
            title: 'Barre chords',
            eyebrow: 'Theory · Chords',
            body: `<p><strong>Barre chords</strong> turn open-chord shapes into <strong>movable</strong> shapes by using one finger as a "bar" across all six strings — a movable nut.</p>
<h3>The two essential shapes</h3>
<ul>
<li><strong>E-shape (root on 6th string):</strong> barre an E or Em shape. At the 1st fret it is F / Fm; slide it up for any root.</li>
<li><strong>A-shape (root on 5th string):</strong> barre an A or Am shape. At the 2nd fret it is B / Bm.</li>
</ul>
[[chord:F:maj]]
<p>Find the root note under your index finger and you instantly know the chord's name anywhere on the neck. Two shapes × twelve frets = every major and minor chord.</p>`,
            takeaways: [
              'A barre finger acts as a movable nut.',
              'E-shape roots on the 6th string; A-shape on the 5th.',
              'Locate the root to name the chord at any fret.',
            ],
          },
          {
            title: 'The CAGED system',
            eyebrow: 'Theory · Chords',
            body: `<p><strong>CAGED</strong> is a framework that maps the whole neck using five open-chord shapes: <strong>C, A, G, E and D</strong>. Any chord can be played in five positions, one per shape.</p>
<p>The shapes connect in that order up the neck. A C chord, for instance, can be played as the open C shape, then an A shape, a G shape, an E shape and a D shape — each rooted higher, all sounding C.</p>
<h3>Why it matters</h3>
<p>CAGED links chords, arpeggios and scales to the same five visual anchors, so a single shape unlocks chord voicings, the notes around them, and the matching scale pattern. It is the bridge between rhythm and lead playing.</p>`,
            takeaways: [
              'CAGED uses five shapes — C A G E D — to cover the neck.',
              'Any chord can be played in five connected positions.',
              'The shapes tie together chords, arpeggios and scales.',
            ],
          },
          {
            title: 'Chord inversions',
            eyebrow: 'Theory · Chords',
            body: `<p>An <strong>inversion</strong> is a chord with a note other than the root in the bass. The notes are the same; their order changes — and so does the colour and the bass line.</p>
<ul>
<li><strong>Root position:</strong> root in the bass (C E G).</li>
<li><strong>1st inversion:</strong> third in the bass (E G C) — written C/E.</li>
<li><strong>2nd inversion:</strong> fifth in the bass (G C E) — written C/G.</li>
</ul>
<p>Inversions let you write smooth bass lines, voice-lead between chords with minimal movement, and avoid big jumps. That "/" notation (a "slash chord") tells you exactly which bass note to play.</p>`,
            takeaways: [
              'An inversion puts a non-root chord tone in the bass.',
              '1st inversion = third in bass; 2nd = fifth in bass.',
              'Slash chords (C/E) name the chord and its bass note.',
            ],
          },
        ],
      },
      {
        id: 'th_intervals', name: 'Intervals',
        lessons: [
          {
            title: 'What is an interval',
            eyebrow: 'Theory · Intervals',
            body: `<p>An <strong>interval</strong> is the distance in pitch between two notes. Intervals are the raw material of melody (notes in sequence) and harmony (notes together). Every scale and chord is just a particular collection of intervals.</p>
<p>Each interval has a <strong>number</strong> (how many letter names it spans) and a <strong>quality</strong> (major, minor, perfect, etc.). From C to E spans C-D-E = a third; because it is four semitones it is a <em>major</em> third.</p>
<p>Train your ear to recognise intervals and you can work out melodies, harmonise on the fly, and understand why chords sound the way they do.</p>`,
            takeaways: [
              'An interval is the distance between two pitches.',
              'It has a number (letters spanned) and a quality.',
              'Intervals are the building blocks of scales and chords.',
            ],
          },
          {
            title: 'Half steps and whole steps',
            eyebrow: 'Theory · Intervals',
            body: `<p>The two smallest intervals are the foundation of every scale:</p>
<ul>
<li><strong>Half step (semitone):</strong> the smallest distance — one fret. C to C♯, or E to F.</li>
<li><strong>Whole step (tone):</strong> two semitones — two frets. C to D, or F to G.</li>
</ul>
<p>On guitar this is beautifully literal: one fret = a half step, two frets = a whole step, on every string. The scale patterns you learned (W-W-H-W-W-W-H for major) are simply recipes of these two intervals.</p>`,
            takeaways: [
              'Half step = one fret (semitone).',
              'Whole step = two frets (tone).',
              'Scale formulas are just sequences of half and whole steps.',
            ],
          },
          {
            title: 'Interval names — unison to octave',
            eyebrow: 'Theory · Intervals',
            body: `<p>Within one octave there are twelve interval sizes, each with a name. Measured in semitones from the root:</p>
<ul>
<li>0 – Unison · 1 – Minor 2nd · 2 – Major 2nd · 3 – Minor 3rd</li>
<li>4 – Major 3rd · 5 – Perfect 4th · 6 – Tritone (♭5/♯4)</li>
<li>7 – Perfect 5th · 8 – Minor 6th · 9 – Major 6th</li>
<li>10 – Minor 7th · 11 – Major 7th · 12 – Octave</li>
</ul>
<p><strong>Perfect</strong> intervals (4th, 5th, octave) sound stable and open. <strong>Major/minor</strong> intervals (2nds, 3rds, 6ths, 7ths) come in a brighter and a darker version one semitone apart.</p>`,
            takeaways: [
              'There are twelve named intervals within an octave.',
              '4ths, 5ths and the octave are "perfect" and stable.',
              '2nds, 3rds, 6ths, 7ths each have a major and minor form.',
            ],
          },
          {
            title: 'Consonance and dissonance',
            eyebrow: 'Theory · Intervals',
            body: `<p>Intervals sit on a spectrum from <strong>consonant</strong> (restful, pleasant) to <strong>dissonant</strong> (tense, wanting to move).</p>
<ul>
<li><strong>Most consonant:</strong> unison, octave, perfect 5th, perfect 4th.</li>
<li><strong>Mildly consonant:</strong> major and minor 3rds and 6ths — the sweetness behind chords.</li>
<li><strong>Dissonant:</strong> 2nds, 7ths and especially the <strong>tritone</strong> — the most unstable interval, historically nicknamed "the devil in music".</li>
</ul>
<p>Dissonance is not "bad" — it is the tension that makes resolution satisfying. Great music constantly moves between the two.</p>`,
            takeaways: [
              'Intervals range from consonant (restful) to dissonant (tense).',
              'Octaves, 5ths and 4ths are the most consonant; 3rds/6ths are sweet.',
              'Dissonance creates the tension that resolution releases.',
            ],
          },
          {
            title: 'Recognising intervals on the fretboard',
            eyebrow: 'Theory · Intervals',
            body: `<p>Because the guitar is symmetrical, every interval has a repeatable <strong>shape</strong>. Learn the shape once and you can spot or play that interval anywhere.</p>
<ul>
<li><strong>Octave:</strong> up two strings, across two frets (6th→4th, 5th→3rd).</li>
<li><strong>Perfect 5th:</strong> up one string, across two frets.</li>
<li><strong>Perfect 4th:</strong> straight across — same fret, next string up (except across the G–B pair).</li>
<li><strong>Major 3rd:</strong> up one string, back one fret.</li>
</ul>
<p>These shapes shift by one fret whenever they cross the B string, because of its different tuning. Internalise the shapes and the fretboard turns into a map of relationships, not isolated dots.</p>`,
            takeaways: [
              'Every interval has a movable shape on the neck.',
              'Octave = 2 strings / 2 frets; 5th = 1 string / 2 frets.',
              'Shapes shift one fret when they cross the B string.',
            ],
          },
        ],
      },
      {
        id: 'th_modes', name: 'Modes',
        lessons: [
          {
            title: 'What are modes — the parent scale relationship',
            eyebrow: 'Theory · Modes',
            body: `<p>A <strong>mode</strong> is a scale created by starting and ending on a different degree of a "parent" scale. Play the notes of C major but treat <strong>D</strong> as home, and you get D Dorian — same seven notes, a new tonal centre and a new mood.</p>
<p>The seven modes of the major scale, in order, are: <strong>Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian</strong> — built on the 1st through 7th degrees.</p>
<p>The trick is that the parent scale's notes never change; what changes is which note your music gravitates toward. That shifting "home" is what gives each mode its character.</p>`,
            takeaways: [
              'A mode starts on a different degree of a parent scale.',
              'The seven modes run Ionian through Locrian.',
              'Same notes, different tonal centre, different mood.',
            ],
          },
          {
            title: 'Ionian and Dorian',
            eyebrow: 'Theory · Modes',
            body: `<p><strong>Ionian</strong> is simply the major scale — the 1st mode, bright and resolved. It is your reference point for hearing how the others differ.</p>
[[scale:C:major]]
<p><strong>Dorian</strong> is the 2nd mode: a minor scale with one twist — a <strong>raised 6th</strong> compared to natural minor. That major 6th gives Dorian a hopeful, jazzy, less-sad minor sound. D Dorian uses the notes of C major but centres on D.</p>
[[scale:D:dorian]]`,
            takeaways: [
              'Ionian is the major scale itself (mode 1).',
              'Dorian is a minor mode with a raised 6th.',
              'That natural 6th gives Dorian its hopeful, jazzy colour.',
            ],
          },
          {
            title: 'Phrygian and Lydian',
            eyebrow: 'Theory · Modes',
            body: `<p><strong>Phrygian</strong> (3rd mode) is a minor scale with a <strong>flattened 2nd</strong>. That semitone right above the root gives a dark, Spanish, flamenco-tinged tension. E Phrygian draws from C major, centred on E.</p>
[[scale:E:phrygian]]
<p><strong>Lydian</strong> (4th mode) is a major scale with a <strong>raised 4th</strong>. That ♯4 floats and shimmers — a dreamy, cinematic brightness. F Lydian uses C major's notes, centred on F.</p>
[[scale:F:lydian]]`,
            takeaways: [
              'Phrygian is minor with a ♭2 — dark and Spanish.',
              'Lydian is major with a ♯4 — dreamy and floating.',
              'Each mode is defined by one or two altered degrees.',
            ],
          },
          {
            title: 'Mixolydian and Aeolian',
            eyebrow: 'Theory · Modes',
            body: `<p><strong>Mixolydian</strong> (5th mode) is a major scale with a <strong>flattened 7th</strong>. It keeps a major, upbeat feel but with a bluesy, dominant edge — the sound of countless rock and blues riffs. G Mixolydian draws from C major.</p>
[[scale:G:mixolydian]]
<p><strong>Aeolian</strong> (6th mode) <em>is</em> the natural minor scale — dark and melancholic. A Aeolian and A natural minor are the same thing, the relative minor of C major.</p>
[[scale:A:aeolian]]`,
            takeaways: [
              'Mixolydian is major with a ♭7 — bluesy and dominant.',
              'Aeolian is identical to the natural minor scale.',
              'Both are everyday modes in rock, blues and pop.',
            ],
          },
          {
            title: 'Locrian',
            eyebrow: 'Theory · Modes',
            body: `<p><strong>Locrian</strong> (7th mode) is the rarest and most unstable mode. It is a minor scale with both a <strong>flattened 2nd</strong> and a <strong>flattened 5th</strong>.</p>
[[scale:B:locrian]]
<p>That diminished 5th means the tonic chord is itself a diminished triad — there is no solid "home" to rest on, which is why Locrian rarely anchors a whole piece. You will meet it most often over a single half-diminished chord in jazz, or for deliberately uneasy, dark passages in metal.</p>`,
            takeaways: [
              'Locrian is minor with a ♭2 and a ♭5.',
              'Its tonic is a diminished chord — no stable home.',
              'Used mostly over half-diminished chords and for dark colour.',
            ],
          },
          {
            title: 'Using modes practically — modal chord progressions',
            eyebrow: 'Theory · Modes',
            body: `<p>Modes only come alive when the <strong>harmony</strong> supports them. Soloing C-major shapes over a C chord just sounds like C major — to hear Dorian you need a progression that makes D feel like home.</p>
<h3>How to make a mode stick</h3>
<ul>
<li><strong>Pedal the root:</strong> stay on or return to the mode's tonic chord so the ear accepts it as home.</li>
<li><strong>Feature the characteristic note:</strong> Dorian's natural 6th, Lydian's ♯4, Mixolydian's ♭7 — lean on the note that makes the mode unique.</li>
<li><strong>Use the mode's own chords:</strong> e.g. D Dorian thrives over a Dm–G vamp; G Mixolydian over G–F.</li>
</ul>
<p>Think of modes not as new scales to memorise, but as the major scale viewed from a different home, with one or two colour notes you deliberately spotlight.</p>`,
            takeaways: [
              'A mode needs harmony that establishes its tonic as home.',
              'Spotlight the characteristic note that defines the mode.',
              'Use modal vamps (e.g. Dm–G for Dorian) to lock the sound in.',
            ],
          },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // PHASE 1 — BEGINNER
  // ══════════════════════════════════════════════════════════════
  {
    id: 'beginner', label: 'Beginner', subtitle: 'Foundational Mechanics',
    sections: [
      {
        id: 'beg_guitar', name: 'The Instrument',
        lessons: [
          {
            title: 'Anatomy & standard tuning',
            eyebrow: 'Beginner · The Instrument',
            body: `<p>Before you play a note, know your tool. The guitar has six strings, numbered 1 (thinnest, highest) through 6 (thickest, lowest). In <strong>standard tuning</strong>, from low to high they are: <strong>E A D G B E</strong>.</p>
<p>A useful mnemonic: <em>Eat A Dead Grasshopper Before Everything</em>. The low E is the thick string nearest your chin; the high e is the thin string closest to the floor when you hold the guitar in playing position.</p>
<h3>Parts of the guitar</h3>
<ul>
<li><strong>Headstock</strong> — holds the tuning pegs (machine heads)</li>
<li><strong>Nut</strong> — the white strip at the top of the fretboard; string slots here</li>
<li><strong>Frets</strong> — the metal strips dividing the neck; numbered 1–20+</li>
<li><strong>Body</strong> — the large resonating section; acoustic = hollow, electric = solid or semi-hollow</li>
<li><strong>Bridge / saddle</strong> — where strings anchor at the body end</li>
</ul>
<h3>Posture</h3>
<p>Sit upright. Rest the guitar body on your dominant-hand thigh (classical players use the non-dominant thigh and a footstool). Keep your fretting wrist slightly away from the neck so fingers curl, not flatten.</p>`,
            takeaways: [
              'Standard tuning low to high: E A D G B E.',
              'Frets are numbered from the nut (fret 1) toward the body.',
              'Good posture prevents injury and improves technique.',
            ],
          },
          {
            title: 'Basic maintenance',
            eyebrow: 'Beginner · The Instrument',
            body: `<p>A well-maintained guitar is easier to play and stays in tune longer. Two immediate priorities: <strong>string freshness</strong> and <strong>intonation</strong>.</p>
<h3>Restringing</h3>
<p>Old strings sound dull and lose elasticity. Change strings every 1–3 months if you play daily. When restringing, replace one string at a time to keep neck tension stable. Wind neatly around the tuning post — 2–3 wraps is plenty. Stretch new strings immediately after fitting: hold each string at the 12th fret and pull it gently upward several times, re-tune, repeat until it stays in pitch.</p>
<h3>Truss rod awareness</h3>
<p>The neck contains a steel rod that resists string tension. A slight forward bow (relief) is normal — roughly 0.2 mm gap at the 8th fret when you hold the 1st and last frets down together. If your action is very high or you hear buzzing on all strings equally, the rod may need adjustment. Start with a qualified tech until you understand the mechanics.</p>
<h3>Action & intonation</h3>
<p>Action is the gap between string and fret. Too high = hard to play; too low = fret buzz. Check intonation at the 12th fret: the harmonic should match the fretted note exactly. Adjust saddle screws if not.</p>`,
            takeaways: [
              'Change strings every 1–3 months and stretch them thoroughly after fitting.',
              'Truss rod adjustments affect neck relief — consult a tech first.',
              'Correct action and intonation make the whole fretboard play in tune.',
            ],
          },
        ],
      },
      {
        id: 'beg_technique', name: 'Fretting & Picking',
        lessons: [
          {
            title: 'Fretting fundamentals',
            eyebrow: 'Beginner · Fretting & Picking',
            body: `<p>The most common beginner mistake is placing the fingertip <em>on</em> the fret wire instead of <em>just behind</em> it. Press close to the fret on the headstock side — you need much less force, and you'll get a clean note without buzz.</p>
<h3>Finger placement rules</h3>
<ul>
<li>Use the <strong>tip</strong> of each finger, not the pad. Keep fingernails short.</li>
<li>Curl fingers so they approach the string from above, not at an angle.</li>
<li>Press only as hard as needed to produce a clean note — excess pressure causes cramp.</li>
<li>Keep unused fingers <strong>hovering</strong> near the strings, not floating out to the side.</li>
</ul>
<h3>Check for buzz</h3>
<p>Play the fretted note slowly. Buzzing usually means: too far from the fret, not pressing hard enough, or a finger accidentally touching an adjacent string. Diagnose by moving your finger incrementally toward the fret until the buzz vanishes.</p>`,
            takeaways: [
              'Press just behind the fret wire, not on it.',
              'Use fingertips, not pads; keep nails short.',
              'Hovering idle fingers above strings builds efficiency.',
            ],
          },
          {
            title: 'Alternate picking on open strings',
            eyebrow: 'Beginner · Fretting & Picking',
            body: `<p><strong>Alternate picking</strong> means strictly alternating down-strokes (↓) and up-strokes (↑). Starting from down, every beat gets a down and every "and" (the eighth note between beats) gets an up. This is the most efficient picking technique for single notes.</p>
[[tab:e|--↓--↑--↓--↑--↓--↑--↓--↑--|
B|----------------------------------|
G|----------------------------------|
D|----------------------------------|
A|----------------------------------|
E|----------------------------------|]]
<p>Practise on the open high e string to a metronome at 60 BPM. Count aloud: "1-and-2-and-3-and-4-and". Once clean, move through all six strings in order — down and back up.</p>
<h3>Pick grip</h3>
<p>Hold the pick between the side of the index finger and the pad of the thumb. The tip should protrude about 3–5 mm. Keep the wrist relaxed — motion comes from a combination of forearm rotation and slight wrist flex, not elbow movement.</p>`,
            takeaways: [
              'Alternate picking: down on beat, up on the "and".',
              'Keep the pick at 3–5 mm protrusion; relax the wrist.',
              'Metronome at 60 BPM, one string at a time before mixing strings.',
            ],
          },
          {
            title: 'Finger independence — the spider exercise',
            eyebrow: 'Beginner · Fretting & Picking',
            body: `<p>The "spider" is a four-finger chromatic exercise that builds independence and left–right coordination. Each finger corresponds to one fret.</p>
[[tab:e|--1--2--3--4--|
B|--1--2--3--4--|
G|--1--2--3--4--|
D|--1--2--3--4--|
A|--1--2--3--4--|
E|--1--2--3--4--|]]
<p>Ascend all six strings (low E to high e), then descend. Keep previous fingers pressed down as you add each new one. Then try descending the finger order: 4-3-2-1. Then try 1-3-2-4, 1-4-2-3, and other permutations.</p>
<p>Start at 50–60 BPM. Clean, even, one note per click. Do not chase speed — chromatic exercises sound awkward but their only purpose is mechanical efficiency.</p>`,
            takeaways: [
              'Finger 1=fret 1, 2=fret 2, 3=fret 3, 4=fret 4 on every string.',
              'Keep all fingers pressed down as you add the next.',
              'Vary the order (4-3-2-1, 1-3-2-4) for full independence.',
            ],
          },
        ],
      },
      {
        id: 'beg_rhythm', name: 'Rhythm Basics',
        lessons: [
          {
            title: 'Reading rhythm — 4/4 and 3/4',
            eyebrow: 'Beginner · Rhythm Basics',
            body: `<p>All music has a pulse called the <strong>beat</strong>. Beats are grouped into bars (measures). The time signature tells you how many beats per bar and which note value gets one beat.</p>
<ul>
<li><strong>4/4</strong> — four quarter-note beats per bar. The most common time in rock, pop, blues, and most Western music. Count: 1-2-3-4 | 1-2-3-4.</li>
<li><strong>3/4</strong> — three quarter-note beats per bar. Waltz feel. Count: 1-2-3 | 1-2-3. Notice beat 1 gets a natural accent.</li>
</ul>
<h3>Note values</h3>
<ul>
<li><strong>Whole note</strong> — lasts 4 beats (in 4/4)</li>
<li><strong>Half note</strong> — lasts 2 beats</li>
<li><strong>Quarter note</strong> — lasts 1 beat</li>
<li><strong>Eighth note</strong> — lasts half a beat; two fit per quarter</li>
</ul>
<p>Use the metronome (top-right icon). Set it to 60 BPM. Clap quarter notes on each click. Then clap eighth notes: one on the click, one exactly halfway between clicks.</p>`,
            takeaways: [
              '4/4: four beats per bar. 3/4: three beats. Beat 1 is naturally accented.',
              'Eighth notes divide each beat in half: "1-and-2-and-3-and-4-and".',
              'Always practise with a metronome — your internal clock needs training.',
            ],
          },
          {
            title: 'Strumming patterns — down/up',
            eyebrow: 'Beginner · Rhythm Basics',
            body: `<p>Strumming a chord means sweeping the pick (or fingers) across multiple strings in one motion. Down-strokes are stronger; up-strokes are lighter — this difference creates dynamics.</p>
<h3>Pattern 1 — All downs</h3>
<p>One down-strum per beat: ↓ ↓ ↓ ↓. Simple, bold. Use this with open Em while you build timing.</p>
<h3>Pattern 2 — Down-up eighth notes</h3>
<p>↓ ↑ ↓ ↑ ↓ ↑ ↓ ↑ — one strum per eighth note. Keep the strumming hand moving in a constant pendulum; <em>miss</em> the strings on up-strokes you want to skip rather than stopping the arm.</p>
<h3>Pattern 3 — Skip strum (classic pop pattern)</h3>
<p>↓ · ↓ ↑ · ↑ ↓ · (· = air strum, hand moves but doesn't hit strings). The skipped beats create the syncopated feel of most pop songs.</p>
<p>Try each pattern over Am → Em → C → G (4 strums each) with the metronome at 70 BPM.</p>`,
            takeaways: [
              'Keep the strumming arm moving constantly; miss strings intentionally.',
              'Down-strokes feel strong; up-strokes feel lighter — use this contrast.',
              'Memorise the "constant pendulum" concept before learning complex patterns.',
            ],
          },
        ],
      },
      {
        id: 'beg_chords', name: 'Open Chords',
        lessons: [
          {
            title: 'Core open chords — A, Am, C, D, Dm, E, Em, G',
            eyebrow: 'Beginner · Open Chords',
            body: `<p>These eight chords will let you play thousands of songs. "Open" means at least one string rings without being fretted.</p>
[[chord:E:maj]]
[[chord:A:maj]]
[[chord:C:maj]]
[[chord:G:maj]]
<p>Learn two chords per week. Practise switching between them: set a timer for 60 seconds and count how many clean changes you complete (the "one-minute changes" drill). Aim for 30+ before moving on.</p>
[[chord:E:min]]
[[chord:A:min]]
[[chord:D:maj]]
[[chord:D:min]]`,
            takeaways: [
              'Eight chords — E Em A Am C D Dm G — cover most beginner songs.',
              'Use one-minute changes drills: count clean switches in 60 seconds.',
              'Don\'t lift your hand high between chords; find the shortest path.',
            ],
          },
          {
            title: 'Power chords',
            eyebrow: 'Beginner · Open Chords',
            body: `<p>A <strong>power chord</strong> (written X5, e.g. E5) is just the root and the perfect fifth — two notes. No third means no major/minor identity, which is why they sound neutral and massive through distortion.</p>
<p>The movable shape on strings 6–5 (or 5–4):</p>
[[tab:e|-----------|
B|-----------|
G|-----------|
D|-----------|
A|--7--7-----|  ← 5th
E|--5--5-----|  ← root (A5)]]
<p>Index finger on root, ring finger two frets up on the next string. Mute all other strings. Slide this shape anywhere — the root note on the low E string names the chord (fret 5 = A, fret 7 = B, fret 8 = C, etc.).</p>`,
            takeaways: [
              'Power chords = root + fifth, no third. Sound heavy through distortion.',
              'Movable shape: index on root, ring finger 2 frets up, next string.',
              'The fret number on the low E string names the chord.',
            ],
          },
          {
            title: 'First-position minor pentatonic',
            eyebrow: 'Beginner · Open Chords',
            body: `<p>The minor pentatonic scale is every beginner's first scale for good reason: 5 notes, no half-steps to worry about, sounds great over blues and rock immediately.</p>
<p>Here it is in A, first position (root at 5th fret, 6th string):</p>
[[scale:A:pentatonic minor]]
<p>Amber dots are the root (A). Learn to ascend and descend this box cleanly at 60 BPM before improvising. Once clean, try: play two notes on each string (the box as written), or try every combination of adjacent pairs. Then try bending the note at the 7th fret of the G string up a whole step — that's the blues money note.</p>`,
            takeaways: [
              'Minor pentatonic: 5 notes, no clashing half-steps.',
              'A minor pentatonic first box: roots at frets 5 and 8 on the E string.',
              'Learn to ascend/descend cleanly before you improvise.',
            ],
          },
          {
            title: 'Reading TAB and chord diagrams',
            eyebrow: 'Beginner · Open Chords',
            body: `<p><strong>TAB</strong> (tablature) is a guitar-specific notation showing which string and fret to play. Six horizontal lines represent the six strings — the bottom line is the low E, the top line is the high e.</p>
[[tab:e|--0--3-----|
B|--1--3-----|
G|--0--2-----|
D|--2--0-----|
A|--3--------|
E|-----------|]]
<p>Numbers on a line = fret number on that string. 0 = open string. Numbers stacked vertically = play simultaneously (a chord). Numbers in sequence = play one after another (a riff or melody).</p>
<h3>Chord diagrams</h3>
<p>A chord diagram shows the fretboard vertically. Vertical lines = strings (low E on the left). Horizontal lines = frets. An amber dot = where to press. ○ = open string. × = mute that string. A number inside the dot = which finger to use (1=index, 2=middle, 3=ring, 4=pinky).</p>`,
            takeaways: [
              'TAB bottom line = low E; top line = high e. Numbers = fret.',
              'Stacked numbers = chord; sequential numbers = melody/riff.',
              'Chord diagrams: × = mute, ○ = open, dots = fret positions, numbers = fingers.',
            ],
          },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // PHASE 2 — INTERMEDIATE
  // ══════════════════════════════════════════════════════════════
  {
    id: 'intermediate', label: 'Intermediate', subtitle: 'Systems & Fretboard Mapping',
    sections: [
      {
        id: 'int_barre', name: 'Barre Chords',
        lessons: [
          {
            title: 'E-shape barre chords',
            eyebrow: 'Intermediate · Barre Chords',
            body: `<p>A barre chord uses your index finger as a movable nut, pressing all six strings across one fret. The <strong>E-shape</strong> is the open E major (or Em) chord shifted up the neck with a barre.</p>
[[chord:F:maj]]
<p>F major (E-shape, fret 1) is the classic first barre chord. Index barres all strings at fret 1; middle, ring and pinky form the familiar E major shape starting from fret 2. The hardest part is getting the index to press cleanly without the 1st and 2nd strings buzzing.</p>
<h3>Fixing the barre</h3>
<ul>
<li>Roll the index finger slightly toward the headstock — the bony edge presses more cleanly than the soft pad.</li>
<li>Keep the thumb directly behind the index finger (not wrapped around).</li>
<li>Bring the elbow inward to put the forearm at a slight angle — this deepens the finger curl.</li>
</ul>
<p>Slide the E-shape anywhere: barre at fret 3 = G major. Fret 5 = A major. Fret 7 = B major.</p>`,
            takeaways: [
              'E-shape barre: index barres all strings, other fingers form E/Em shape.',
              'Roll the index to its bony edge for a cleaner barre.',
              'Slide the shape: fret 1=F, fret 3=G, fret 5=A, fret 7=B.',
            ],
          },
          {
            title: 'A-shape barre chords',
            eyebrow: 'Intermediate · Barre Chords',
            body: `<p>The <strong>A-shape</strong> barre roots on the 5th string. Index barres everything; ring finger (or all three middle fingers together) forms the A major shape on strings 2–4.</p>
[[chord:B:maj]]
<p>B major (A-shape, fret 2) is the typical first A-shape barre. Some players barre strings 2–4 with the ring finger alone; others use a "mini-barre" with the ring finger across 2–4, leaving the pinky free for the optional note on string 1.</p>
<p>Slide the A-shape: fret 2=B, fret 3=C, fret 5=D, fret 7=E. Combined with E-shapes, you can now play every major chord in two positions.</p>`,
            takeaways: [
              'A-shape barre roots on the 5th string.',
              'Fret 2=B, fret 3=C, fret 5=D, fret 7=E.',
              'E-shape + A-shape = every major and minor chord on the neck.',
            ],
          },
        ],
      },
      {
        id: 'int_harmony', name: 'Harmony & Chords',
        lessons: [
          {
            title: 'Triads across the top three strings',
            eyebrow: 'Intermediate · Harmony & Chords',
            body: `<p>A <strong>triad</strong> voiced on strings 1–2–3 (high e, B, G) fits entirely under one hand position and moves in predictable shapes as you go up the neck. There are three forms for each quality:</p>
<ul>
<li><strong>Root position</strong> — root on top string</li>
<li><strong>1st inversion</strong> — third on top</li>
<li><strong>2nd inversion</strong> — fifth on top</li>
</ul>
<p>For major triads on strings 1–3, the three shapes cycle as you ascend. Knowing them lets you comp melodies, solo with chord tones, and voice-lead cleanly without leaving the high register.</p>
[[scale:C:major]]
<p>Practise the C major triad in all three inversions, ascending the neck on strings 1–3, then descending. Name the inversion out loud as you play each one.</p>`,
            takeaways: [
              'Top-string triads cycle through root, 1st and 2nd inversions up the neck.',
              'Three shapes cover all inversions for strings 1–2–3.',
              'Knowing inversions enables smooth voice-leading between chords.',
            ],
          },
          {
            title: '7th chords — maj7, min7, dom7',
            eyebrow: 'Intermediate · Harmony & Chords',
            body: `<p>A seventh chord adds one more third above a triad. Three common flavours:</p>
[[chord:G:7]]
[[chord:C:maj7]]
[[chord:A:min7]]
<p>The <strong>dominant 7</strong> (G7) is built on the fifth degree of a key and wants desperately to resolve to the tonic. The tritone between its 3rd and ♭7 creates the tension. The <strong>major 7</strong> (Cmaj7) is lush and dreamy — a major triad with a major seventh on top. The <strong>minor 7</strong> (Am7) is smooth — minor triad + ♭7.</p>`,
            takeaways: [
              'Dom7 = major triad + ♭7; creates strong pull to tonic.',
              'Maj7 = major triad + major 7; lush and open.',
              'Min7 = minor triad + ♭7; smooth and mellow.',
            ],
          },
          {
            title: 'The CAGED system',
            eyebrow: 'Intermediate · Harmony & Chords',
            body: `<p>CAGED maps every major chord to five positions on the neck using the five open-chord shapes: <strong>C, A, G, E, D</strong>. They connect in this order, each overlapping the next as you ascend.</p>
<p>Play C major in all five positions:</p>
<ul>
<li>C-shape open (fret 0)</li>
<li>A-shape barre (fret 3)</li>
<li>G-shape (fret 5)</li>
<li>E-shape barre (fret 8)</li>
<li>D-shape (fret 10)</li>
</ul>
<p>Each shape also defines the arpeggio and scale pattern around it. CAGED bridges chord, arpeggio and lead playing from the same visual anchor.</p>`,
            takeaways: [
              'CAGED gives every chord five positions across the neck.',
              'Shapes connect in order C→A→G→E→D as you ascend.',
              'Each shape links the chord, its arpeggio, and the surrounding scale.',
            ],
          },
          {
            title: 'The circle of fifths — predicting progressions',
            eyebrow: 'Intermediate · Harmony & Chords',
            body: `<p>The <strong>circle of fifths</strong> is the most useful map in music theory. Moving clockwise adds a sharp; counter-clockwise adds a flat. Keys next to each other share almost all their notes.</p>
<p>Why it matters practically:</p>
<ul>
<li>The <strong>V→I cadence</strong> (moving one step clockwise) is the strongest harmonic motion in Western music.</li>
<li>If you hear a song modulate or a chord that "doesn't fit", it's usually borrowing from the key next door.</li>
<li>The three keys closest to your key contain the chords most likely to appear in a progression.</li>
</ul>
<p>Open the Circle of Fifths tool (Tools tab) and click through each key. Notice how the diatonic chords shift as you move around the wheel.</p>`,
            takeaways: [
              'Adjacent keys on the CoF share nearly all their notes.',
              'V→I (one step clockwise) is the strongest cadential motion.',
              'Borrowed chords usually come from neighbouring keys.',
            ],
          },
          {
            title: 'Harmonising the major scale — diatonic chords',
            eyebrow: 'Intermediate · Harmony & Chords',
            body: `<p>Stack thirds on each degree of the major scale and you get the <strong>diatonic chords</strong> — the seven chords that naturally belong to a key.</p>
<p>In C major:</p>
<ul>
<li>I — C major</li>
<li>ii — D minor</li>
<li>iii — E minor</li>
<li>IV — F major</li>
<li>V — G major</li>
<li>vi — A minor (relative minor)</li>
<li>vii° — B diminished</li>
</ul>
<p>Upper-case numerals = major; lower-case = minor; ° = diminished. This system is key-independent — the same I–IV–V–vi pattern works in every key. Most pop songs use only these seven chords.</p>`,
            takeaways: [
              'Stack thirds from each scale degree to get the 7 diatonic chords.',
              'I ii iii IV V vi vii° — memorise this quality sequence.',
              'Roman numerals are key-independent: I–IV–V works in any key.',
            ],
          },
        ],
      },
      {
        id: 'int_scales', name: 'Scale Systems',
        lessons: [
          {
            title: 'Pentatonic — all five positions',
            eyebrow: 'Intermediate · Scale Systems',
            body: `<p>The five pentatonic box positions interlock like puzzle pieces to cover the entire neck. Knowing all five means you can play in the same key anywhere without shifting.</p>
[[scale:A:pentatonic minor]]
<p>Position 1 (the one you learned) has roots on the 6th and 1st strings at fret 5. Position 2 starts two frets higher. Each position connects to the next — the last note of one box is the first note of the next. Practise shifting between adjacent positions by running up one box and starting the next immediately where it connects.</p>`,
            takeaways: [
              'Five positions cover the whole neck in one key.',
              'Adjacent boxes connect — the top of one is the bottom of the next.',
              'Practise shifting between positions rather than staying in one box.',
            ],
          },
          {
            title: 'The blues scale',
            eyebrow: 'Intermediate · Scale Systems',
            body: `<p>The blues scale is the minor pentatonic with one added note: the <strong>♭5</strong> (diminished fifth, also called the "blue note"). This chromatic passing tone gives the scale its gritty, vocal character.</p>
[[scale:A:blues]]
<p>A blues scale: A C D E♭ E G. The ♭5 (E♭) sits between the 4th and 5th and is almost always treated as a passing tone — slide into it from below, bend it up, or brush through it. Landing on it and sitting creates extreme tension.</p>`,
            takeaways: [
              'Blues scale = minor pentatonic + ♭5 ("blue note").',
              'Treat the ♭5 as a passing tone: slide, bend, or brush through it.',
              'It\'s the same fingering pattern as pentatonic with one added note per string.',
            ],
          },
          {
            title: 'Major scale — all seven positions',
            eyebrow: 'Intermediate · Scale Systems',
            body: `<p>The major scale has <strong>seven positions</strong> (one per mode) that cover the neck. Knowing all seven gives you the full harmonic map: every chord tone, every mode, every arpeggio shape.</p>
[[scale:C:major]]
<p>Start with position 1 (Ionian, root on the 6th string lowest in the key). Then learn the pattern starting from the 2nd degree (Dorian shape), then 3rd (Phrygian), etc. Each position is a mode of the major scale — they share the same notes but start in a different place. Connecting these patterns is the intermediate-to-advanced transition.</p>`,
            takeaways: [
              'Major scale has 7 positions — one per mode — covering the whole neck.',
              'Each position is the same parent scale viewed from a different starting degree.',
              'Connecting positions unlocks the entire fretboard in a single key.',
            ],
          },
        ],
      },
      {
        id: 'int_articulation', name: 'Articulation',
        lessons: [
          {
            title: 'Hammer-ons and pull-offs',
            eyebrow: 'Intermediate · Articulation',
            body: `<p>Articulation techniques let you play more notes with fewer pick strokes, creating smoother, more vocal phrasing.</p>
<h3>Hammer-on</h3>
<p>Pick a note, then firmly "hammer" a higher finger onto the fretboard without picking again. The impact itself makes the note sound. Written with a slur (curved line) in TAB or the letter "h".</p>
[[tab:e|--5h7--|
B|-------|]]
<h3>Pull-off</h3>
<p>The reverse: two fingers are already placed. Pick the higher fret, then pull the fretting finger slightly sideways and off — the motion plucks the lower note. Written with the letter "p".</p>
[[tab:e|--7p5--|
B|-------|]]
<p>Combine them: 5h7p5h7p5… a legato run. The notes between pick strokes should be equally loud — this takes deliberate control.</p>`,
            takeaways: [
              'Hammer-on: strike a higher fret without re-picking.',
              'Pull-off: pull the finger sideways to sound the lower note.',
              'Even volume between picked and legato notes requires slow, deliberate practice.',
            ],
          },
          {
            title: 'Slides, bends, vibrato, palm muting',
            eyebrow: 'Intermediate · Articulation',
            body: `<p>These four techniques are the difference between playing notes and playing <em>music</em>. Each shapes the tone around the note.</p>
<h3>Slides</h3>
<p>Pick a note, maintain pressure, and move the finger to the target fret. Ascending (/) or descending (\\). The sliding sound is part of the expression — don't try to silence it.</p>
<h3>Bends</h3>
<p>Push the string across the fretboard (toward the ceiling on the lower strings, toward the floor on the higher strings) to raise the pitch. A half-step bend raises by one fret's worth of pitch; a whole-step by two frets. Use multiple fingers to support the bend.</p>
<h3>Vibrato</h3>
<p>Rapidly oscillate a bend — push up slightly and return to pitch repeatedly. A fast, narrow vibrato sounds tense; a slow, wide vibrato sounds emotional and vocal.</p>
<h3>Palm muting</h3>
<p>Rest the heel of your picking hand lightly on the strings just above the bridge saddle. Produces a muffled, percussive sound. The further from the saddle, the more muted. Essential for rhythmic chug patterns in rock.</p>`,
            takeaways: [
              'Bends: push perpendicular to the string. Support with multiple fingers.',
              'Vibrato: oscillate a bend rhythmically — wide = emotional, narrow = tense.',
              'Palm muting: heel on strings near saddle for percussive chug.',
            ],
          },
        ],
      },
      {
        id: 'int_ear', name: 'Ear Training',
        lessons: [
          {
            title: 'Interval recognition basics',
            eyebrow: 'Intermediate · Ear Training',
            body: `<p>Recognising intervals by ear is the foundation of playing by ear, transcribing, and improvising meaningfully. Each interval has a distinctive "colour" you can learn to identify.</p>
<h3>Common interval references</h3>
<ul>
<li><strong>Minor 2nd (m2)</strong> — "Jaws" theme — very tense, dissonant</li>
<li><strong>Major 2nd (M2)</strong> — "Happy Birthday" first two notes</li>
<li><strong>Minor 3rd (m3)</strong> — "Smoke on the Water" (first two notes)</li>
<li><strong>Major 3rd (M3)</strong> — "When the Saints Go Marching In" (opening)</li>
<li><strong>Perfect 4th (P4)</strong> — "Here Comes the Bride"</li>
<li><strong>Tritone</strong> — "The Simpsons" theme, "Maria" (West Side Story)</li>
<li><strong>Perfect 5th (P5)</strong> — "Star Wars" main theme</li>
<li><strong>Octave</strong> — "Somewhere Over the Rainbow" (opening leap)</li>
</ul>
<p>Use the Ear Training tool to drill these. Start with just minor 3rd vs perfect 5th — the most common in rock/blues. Expand gradually.</p>`,
            takeaways: [
              'Each interval has a distinctive sound — use song references to remember.',
              'Start with m3 vs P5. Add intervals one at a time as each becomes automatic.',
              'Recognising intervals is learned through daily repetition, not intellect.',
            ],
          },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // PHASE 3 — ADVANCED
  // ══════════════════════════════════════════════════════════════
  {
    id: 'advanced', label: 'Advanced', subtitle: 'Theoretical Optimisation',
    sections: [
      {
        id: 'adv_harmony', name: 'Extended Harmony',
        lessons: [
          {
            title: 'Extended chords — 9ths, 11ths, 13ths',
            eyebrow: 'Advanced · Extended Harmony',
            body: `<p>Beyond the 7th, you can keep stacking thirds: add a 9th (same as 2nd, one octave up), an 11th (4th), and a 13th (6th). The resulting chords are richer, more colourful, and inherently more complex to voice on guitar.</p>
[[chord:G:9]]
<p>In practice, you rarely play all seven notes — you drop the 5th and sometimes the root, keeping the most characterful tones: the 3rd, 7th, and the extension. A Gmaj9 might be voiced as just four notes, using the most resonant string combination.</p>
<h3>Where they live</h3>
<p>Extended chords appear naturally at every degree of the major scale: Imaj9, ii9, IIIm11b, IVmaj9#11, V13, vim9, viiø11. Jazz uses them as a default vocabulary; in rock and pop they add colour over a static harmony.</p>`,
            takeaways: [
              '9th = 2nd an octave up; 11th = 4th; 13th = 6th.',
              'In voicings, drop the 5th first; root is often optional when it\'s in the bass.',
              'Extended chords are any 7th chord with one or more of these additions.',
            ],
          },
          {
            title: 'Altered dominants — 7#9 and 7b9',
            eyebrow: 'Advanced · Extended Harmony',
            body: `<p>Altered dominant chords modify one or more of the "upper extensions" (9th, 11th, 13th) of a dominant 7 chord. The result is extreme tension that creates a stronger pull to the tonic.</p>
<p>The <strong>7#9</strong> ("Hendrix chord") — famously used in "Purple Haze" — contains a major and minor third simultaneously. The clash is the point.</p>
[[chord:E:7]]
<p>The <strong>7b9</strong> has a minor second at the top of the chord — maximum dissonance, maximum resolution pull. Both chords belong to the altered scale (7th mode of the melodic minor) and are the bread and butter of bebop and fusion.</p>`,
            takeaways: [
              '7#9 = dominant 7 + raised 9th. Clashing major/minor 3rd is intentional.',
              '7b9 = dominant 7 + minor 9th. Maximum tension, strong resolution.',
              'Both come from the altered scale (melodic minor built on the ♭7).',
            ],
          },
          {
            title: 'Modal interchange — borrowing chords',
            eyebrow: 'Advanced · Extended Harmony',
            body: `<p><strong>Modal interchange</strong> means temporarily borrowing a chord from the parallel key (same root, different mode). C major can borrow from C minor, C Dorian, C Phrygian, etc.</p>
<p>The most common borrowed chord in rock is the <strong>♭VII</strong> — in C major, that's B♭ major, borrowed from C Mixolydian. It sounds immediately familiar (Beatles, Oasis, countless others).</p>
<p>Other popular borrows:</p>
<ul>
<li><strong>♭III</strong> (E♭ in C) — from parallel minor, dark and powerful</li>
<li><strong>iv</strong> (Fm in C) — minor subdominant, melancholic</li>
<li><strong>♭VI</strong> (A♭ in C) — dreamy, cinematic</li>
</ul>
<p>The key insight: you don't need to establish a new key — just use the chord as a colour and return to your tonic.</p>`,
            takeaways: [
              'Modal interchange = borrowing from the parallel mode (same root, different mode).',
              '♭VII, ♭III, iv and ♭VI are the most common borrowed chords in rock.',
              'Return to tonic after the borrowed chord — no need to modulate fully.',
            ],
          },
          {
            title: 'Secondary dominants',
            eyebrow: 'Advanced · Extended Harmony',
            body: `<p>A <strong>secondary dominant</strong> is a dominant 7 chord built on a degree that isn't the V of the home key. It temporarily tonicises (makes feel like home) whatever chord it precedes.</p>
<p>Written V/ii, V/IV, V/vi, etc. (read: "five of two", "five of four"). In C major:</p>
<ul>
<li>V/ii = A7 → Dm (A7 is the V of D minor)</li>
<li>V/IV = C7 → F (C7 is the V of F major)</li>
<li>V/V = D7 → G (D7 is the V of G major)</li>
<li>V/vi = E7 → Am (E7 is the V of A minor)</li>
</ul>
<p>They add forward motion and drama without leaving the key. The circle of fifths shows exactly which chord each secondary dominant resolves to — move one step clockwise.</p>`,
            takeaways: [
              'Secondary dominant = V7 of any diatonic chord, not just the tonic.',
              'V/V (D7 in C) → G is the most common. Adds momentum before the V chord.',
              'Each secondary dominant resolves one step clockwise on the circle of fifths.',
            ],
          },
          {
            title: 'Tritone substitution',
            eyebrow: 'Advanced · Extended Harmony',
            body: `<p>A <strong>tritone substitution</strong> replaces a dominant 7 chord with another dominant 7 whose root is a tritone (6 semitones) away. The two chords share the same 3rd and 7th — just inverted — so the resolution works identically but with chromatic bass movement.</p>
<p>G7 resolves to C. Its tritone sub is D♭7 (D♭ is 6 semitones from G). D♭7 also resolves to C — but with the bass moving D♭→C (a semitone, very smooth).</p>
<p>Why it works: G7 contains B and F (its 3rd and 7th). D♭7 contains F and B♭ (enharmonically C♭) — the same notes, flipped. The ear still hears the resolution, but the bass movement is more interesting.</p>`,
            takeaways: [
              'Tritone sub: replace V7 with V7 a tritone away. Same resolution, chromatic bass.',
              'G7 → D♭7: both resolve to C because they share the same 3rd and 7th.',
              'Tritone subs create descending chromatic bass lines over II-V-I progressions.',
            ],
          },
        ],
      },
      {
        id: 'adv_modes', name: 'Modes & Scales',
        lessons: [
          {
            title: 'The seven modes — complete guide',
            eyebrow: 'Advanced · Modes & Scales',
            body: `<p>The seven modes of the major scale each start on a different degree. Same parent notes, different tonal centre, completely different character.</p>
[[scale:C:ionian]]
[[scale:D:dorian]]
[[scale:E:phrygian]]
[[scale:F:lydian]]
[[scale:G:mixolydian]]
[[scale:A:aeolian]]
[[scale:B:locrian]]
<p>The key to using modes is establishing the tonal centre harmonically. Playing D Dorian over a D minor chord is not the same as playing C major — your ear is anchored to D as home, which is what makes the Dorian sound (specifically the raised 6th) audible.</p>`,
            takeaways: [
              'Ionian=major; Aeolian=natural minor. The rest are alterations of these.',
              'Characteristic notes: Dorian ♮6, Phrygian ♭2, Lydian ♯4, Mixolydian ♭7, Locrian ♭2♭5.',
              'The harmony must establish the mode\'s root as home for it to sound modal.',
            ],
          },
          {
            title: 'Harmonic minor and melodic minor',
            eyebrow: 'Advanced · Modes & Scales',
            body: `<p>These two scales extend beyond the seven modes of the major scale and are sources of the most expressive and unusual sounds in Western music.</p>
<p><strong>Harmonic minor</strong>: raise the 7th of natural minor. This creates a dominant chord on V (previously a minor chord in natural minor), enabling the strong V→i cadence in minor keys. The augmented second between ♭6 and ♮7 gives harmonic minor its distinctive Spanish/Eastern sound.</p>
[[scale:A:harmonic minor]]
<p><strong>Melodic minor</strong>: raise both the 6th and 7th when ascending, return to natural minor when descending (classical). In jazz, the ascending form is used in both directions and is called the "jazz minor". Its modes include the Lydian dominant (mode 4) and the altered scale (mode 7) — two of the most important scales in modern harmony.</p>
[[scale:A:melodic minor]]`,
            takeaways: [
              'Harmonic minor: raise ♮7 to create dominant V chord in minor keys.',
              'Melodic minor (jazz form, both directions): raises both 6th and 7th.',
              'Melodic minor\'s modes (Lydian dominant, altered) are essential in jazz and fusion.',
            ],
          },
        ],
      },
      {
        id: 'adv_technique', name: 'Advanced Technique',
        lessons: [
          {
            title: 'Sweep picking — 3 to 5 string arpeggios',
            eyebrow: 'Advanced · Technique',
            body: `<p><strong>Sweep picking</strong> uses a single smooth pick stroke to play consecutive strings in one motion. It's the most efficient technique for arpeggios and sounds uniquely fluid at speed.</p>
<p>The pick "falls" through the strings on the downstroke like a slow strum, but each note must ring individually — not as a chord. Mute each string with the fretting hand immediately after playing it, so only one note sounds at a time.</p>
<h3>Start with a 3-string minor arpeggio</h3>
[[tab:e|--5----|
B|--5----|
G|--4----|
D|-------|
A|-------|
E|-------|]]
<p>Go up with a single downstroke, go down with a single upstroke. The fretting-hand "rolling" technique — pressing each string with a slight rolling motion of the finger — is the critical skill. Start at 50 BPM. Speed will come naturally once the rolling motion is clean.</p>`,
            takeaways: [
              'Sweep = single pick stroke across multiple strings, one note at a time.',
              'Fret-hand rolling: mute each note immediately after sounding it.',
              'Start with 3-string shapes before moving to 5 and 6 string sweeps.',
            ],
          },
          {
            title: 'Economy picking and hybrid picking',
            eyebrow: 'Advanced · Technique',
            body: `<p><strong>Economy picking</strong> is strict alternate picking except when crossing strings: when moving from a lower string to a higher one, the downstroke does both (the last note of the lower string and the first of the higher). This eliminates the "outside" pick motion that strict alternate picking requires on string changes.</p>
<p><strong>Hybrid picking</strong> uses the pick and the middle/ring/pinky fingers of the picking hand simultaneously. The pick handles the lower strings; fingers pluck the higher strings. This enables intervals, chords, and complex patterns that single picking cannot achieve efficiently.</p>
<p>For hybrid, practise simple double-stops: pick the low E, simultaneously pluck the G string with your middle finger. Then add a third voice. Country players build "chicken picking" textures from this technique; rock players use it for pedal-steel bends and double-stop licks.</p>`,
            takeaways: [
              'Economy picking: combine alt-picking with sweeping across string changes.',
              'Hybrid picking: pick + fingers simultaneously for multi-voice textures.',
              'Hybrid enables pedal-steel bends, double-stops, and arpeggio textures impossible with flat-picking alone.',
            ],
          },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // PHASE 4 — EXPERT
  // ══════════════════════════════════════════════════════════════
  {
    id: 'expert', label: 'Expert', subtitle: 'Mastery & Complete Freedom',
    sections: [
      {
        id: 'exp_harmony', name: 'Upper Harmony',
        lessons: [
          {
            title: 'Polychords and quartal harmony',
            eyebrow: 'Expert · Upper Harmony',
            body: `<p>A <strong>polychord</strong> stacks two complete chords simultaneously — typically notated as one chord over another (e.g. F/C means F major triad over C major triad). The result has a dense, orchestral quality beyond any single chord name.</p>
<p><strong>Quartal harmony</strong> builds chords from stacked perfect fourths instead of thirds. Three fourths stacked (e.g. A D G) creates an open, ambiguous sound that doesn't immediately sound major or minor — a favourite of McCoy Tyner, Bill Frisell, and modern jazz.</p>
<p>On guitar, quartal voicings fall naturally on adjacent strings (since most adjacent strings are a fourth apart). A single quartal shape with four notes gives you multiple tonal centres depending on context.</p>`,
            takeaways: [
              'Polychords = two stacked triads. Dense, orchestral, chromatic.',
              'Quartal harmony = stacked fourths. Ambiguous, open, modern sound.',
              'Quartal shapes are geometrically simple on guitar — fourths are the native tuning interval.',
            ],
          },
          {
            title: 'Negative harmony and reharmonisation',
            eyebrow: 'Expert · Upper Harmony',
            body: `<p><strong>Negative harmony</strong> is an axis-based transformation: flip every note in a chord or melody around the axis between E and E♭ (in C major). The result is the "mirror" version — major becomes minor and vice versa, but the harmonic function is analogous.</p>
<p>C major's negative is C minor. G7's negative is Fm7b5. A I–V–vi–IV progression becomes i–IV–III–VI in the negative. This is why some cover versions that sound surprisingly emotional are actually the negative-harmony transform of the original.</p>
<p><strong>Spontaneous reharmonisation</strong> is the art of substituting chords in real time while keeping a melody intact. Tools: tritone subs, secondary dominants, modal interchange, chromatic approach chords, and negative harmony all combine to let you recolor any progression on the fly.</p>`,
            takeaways: [
              'Negative harmony: mirror chords around the E/E♭ axis in the key of C.',
              'I→i, V→IV, vi→III in the negative mirror.',
              'Real-time reharmonisation draws on all substitution techniques at once.',
            ],
          },
        ],
      },
      {
        id: 'exp_rhythm', name: 'Advanced Rhythm',
        lessons: [
          {
            title: 'Odd time signatures — 5/4, 7/8, 11/8',
            eyebrow: 'Expert · Advanced Rhythm',
            body: `<p>Odd time signatures group beats asymmetrically. The key is finding the natural subdivision — don't try to count every unit. Instead, feel the groups.</p>
<ul>
<li><strong>5/4</strong>: group as 3+2 or 2+3 (e.g. "Take Five" = 3+2)</li>
<li><strong>7/8</strong>: group as 3+2+2, 2+3+2, or 2+2+3</li>
<li><strong>11/8</strong>: common groupings are 3+3+3+2 or 4+4+3</li>
</ul>
<p>The metronome can help but is limited for odd meters — use a drum machine or DAW loop instead. Start by tapping the groupings on your knee while listening to music in each meter. Then apply the groupings to a simple riff before adding chord changes.</p>`,
            takeaways: [
              'Feel the beat groups, don\'t count every subdivision.',
              '5/4 = 3+2 or 2+3; 7/8 = 2+2+3 most common; feel where the accent falls.',
              'Tap groupings against recordings before attempting to play in odd meters.',
            ],
          },
          {
            title: 'Polyrhythms and metric modulation',
            eyebrow: 'Expert · Advanced Rhythm',
            body: `<p>A <strong>polyrhythm</strong> is two rhythmic patterns with different cycle lengths played simultaneously — 3-against-4, 4-against-5, etc. The most accessible: while your foot taps 4 beats, your picking hand plays triplets (3 per beat). The patterns resync every 12 eighth notes.</p>
<p><strong>Metric modulation</strong> is a tempo change achieved by redefining which subdivision becomes the new beat. If you're in 4/4 at 120 BPM and the eighth-note triplet (80 BPM sub-pulse) becomes the new quarter note, the tempo shifts to 80 BPM without a gap. Beethoven and Elliot Carter used this; so does every djent guitarist alive.</p>
<p>Practise: clap quarter notes with your left hand, triplets with your right. Get these clean before attempting on guitar. The independence is the skill.</p>`,
            takeaways: [
              'Polyrhythm: two different rhythmic cycles simultaneously. Start 3-against-4.',
              'Metric modulation: a subdivision becomes the new beat, shifting tempo seamlessly.',
              'Body independence (tap foot vs. pick hand) must be drilled in isolation first.',
            ],
          },
        ],
      },
      {
        id: 'exp_integration', name: 'Integration',
        lessons: [
          {
            title: 'Playing the changes',
            eyebrow: 'Expert · Integration',
            body: `<p>"Playing the changes" means targeting the notes that define each chord as it passes, not just soloing in the key. Over a ii–V–I in C (Dm7 → G7 → Cmaj7), you emphasise different tones at each chord:</p>
<ul>
<li>Over Dm7: hit the A (5th) and C (♭7) on strong beats</li>
<li>Over G7: hit the B (3rd) and F (♭7) — the tritone that pulls to resolution</li>
<li>Over Cmaj7: land on E (3rd) or B (7th) for a jazzy arrival</li>
</ul>
<p>The scale you use matters less than the notes you land on. A bebop player can use any chromatic note as a passing tone as long as they resolve to a chord tone on the beat.</p>`,
            takeaways: [
              'Playing changes = targeting chord tones (3rd, 7th) on strong beats.',
              'Chromatic passing tones work if they resolve to a chord tone on the beat.',
              'The 3rd and 7th define each chord quality; land there on beats 1 and 3.',
            ],
          },
          {
            title: 'Total technical integration',
            eyebrow: 'Expert · Integration',
            body: `<p>At the expert level, technique is no longer a set of isolated skills — it is a fluid vocabulary. Every mechanical tool (sweep, hybrid, legato, economy, tapping, bends, vibrato) becomes available at any moment, chosen instinctively for the musical situation.</p>
<h3>Signs of integration</h3>
<ul>
<li>You switch picking techniques mid-phrase without thinking about it</li>
<li>Your dynamics are fully intentional — every note has exactly the volume you intended</li>
<li>Microtonal bends (quarter-tone, blue-note inflections) appear naturally in your phrasing</li>
<li>You can play the same phrase in multiple positions and textures without losing musicality</li>
<li>You hear a chord progression and immediately hear multiple reharmonisation options</li>
</ul>
<p>Integration takes years. It comes from playing music, not exercises. Record yourself weekly. Listen back critically. The gap between what you intend and what you play is the frontier.</p>`,
            takeaways: [
              'Integration = all techniques available at once, chosen by musical instinct.',
              'Record weekly; the gap between intention and execution is what to practise.',
              'Microtonal inflection, dynamic control, and spontaneous reharmonisation are the final frontiers.',
            ],
          },
        ],
      },
    ],
  },
];

export const kPhases = _build();

export function allLessons() {
  return kPhases.flatMap(ph =>
    ph.sections.flatMap(sec => sec.lessons)
  );
}

export function lessonById(id) {
  return allLessons().find(l => l.id === id) ?? null;
}
