// Guitar style taxonomy: families → styles with fretboard integration data.
// All content is music-education accurate one-liners and short paragraphs.

export const kStyleFamilies = [
  {
    id: 'classical-traditional',
    name: 'Classical & Traditional',
    styles: [
      {
        id: 'classical',
        name: 'Classical',
        what: 'Precise fingerstyle technique rooted in European concert tradition — clear melody over arpeggiated bass.',
        technique: 'Alternating-finger plucking (p-i-m-a) with the right hand; left-hand classical fretting with perpendicular fingers and high-arched wrist.',
        detail: 'Classical guitar emphasises tone production, dynamic shading, and long arching phrases. Players use nylon-string instruments held on the left leg with an elevated foot rest. Pieces often combine a melody on the treble strings with a moving bass line and inner voices, demanding independent control of each right-hand finger.',
        fretboard: { scale: 'major', progression: 'I-IV-V' },
      },
      {
        id: 'flamenco',
        name: 'Flamenco',
        what: 'Spanish Romani tradition built on rapid rasgueado strumming, percussive golpe taps, and soulful melodic runs.',
        technique: 'Rasgueado (outward fan strokes with individual fingers), picado (single-note runs), and thumb-driven alzapúa on bass strings.',
        detail: 'Flamenco uses the Phrygian mode to create intense, dark tonality. The guitar accompanies singers (cante) and dancers (baile), so the player must be acutely aware of rhythmic cycles (compás). Capo use is common to match the singer\'s vocal range, and golpe taps on the soundboard add percussive accent.',
        fretboard: { scale: 'phrygian', progression: 'i-bVII-bVI' },
      },
    ],
  },
  {
    id: 'acoustic-roots-folk',
    name: 'Acoustic Roots & Folk',
    styles: [
      {
        id: 'folk',
        name: 'Folk',
        what: 'Honest, song-driven strumming and fingerpicking rooted in Anglo-American traditional music.',
        technique: 'Down-up strumming with a flat pick or thumb, basic Travis-picking patterns, and simple open-chord shapes.',
        detail: 'Folk guitar prioritises accessibility and storytelling. Open tunings and a capo are standard tools to accommodate vocal ranges. The style prizes clarity of the lyric over technical display, so rhythmic feel and confident strumming carry more weight than speed.',
        fretboard: { scale: 'major', progression: 'I-IV-V' },
      },
      {
        id: 'bluegrass',
        name: 'Bluegrass',
        what: 'High-energy acoustic flatpicking and chop chords from the Appalachian string-band tradition.',
        technique: 'Alternate flatpicking for lead lines (Doc Watson-style), and percussive "chop" strumming on beats 2 and 4 for rhythm.',
        detail: 'Bluegrass guitar weaves between lead and rhythm roles in an ensemble with banjo, fiddle, mandolin, and bass. Lead lines follow the pentatonic and major scales in cross-picked or flatpicked runs. The "chop" provides a mando-like snare effect that locks the groove.',
        fretboard: { scale: 'major', progression: 'I-IV-V' },
      },
      {
        id: 'celtic',
        name: 'Celtic',
        what: 'Lyrical, modal fingerstyle accompanying jigs, reels, and airs from Ireland and Scotland.',
        technique: 'DADGAD or alternate tunings, droning open strings under modal melodies, and rhythmic "boom-chuck" accompaniment.',
        detail: 'Celtic guitar often uses DADGAD tuning, which creates a Dsus4 open chord ideal for the Dorian and Mixolydian modes central to Irish and Scottish tunes. Accompanists weave chord fragments around the melody, exploiting open-string drones to add depth. Ornaments like hammer-ons and pull-offs mimic fiddle phrasing.',
        fretboard: { scale: 'dorian', progression: 'i-bVII-IV-i' },
      },
      {
        id: 'hawaiian',
        name: 'Hawaiian / Slack Key',
        what: 'Warm, open-tuned fingerpicking tradition unique to Hawaii, with a relaxed feel and rich open voicings.',
        technique: 'Thumb plucks bass notes on the low strings while fingers pick melody and inner voices on higher strings in open tunings (open G, open C).',
        detail: 'Slack key (ki ho\'alu) uses various open tunings where strings are "slacked" below standard pitch. The style evolved from 19th-century Mexican cowboy guitar and absorbed Hawaiian chant sensibility. Players create a full solo arrangement — bass, chords, and melody — all from one instrument.',
        fretboard: { scale: 'major', progression: 'I-IV-V' },
      },
    ],
  },
  {
    id: 'blues',
    name: 'Blues',
    styles: [
      {
        id: 'delta',
        name: 'Delta Blues',
        what: 'Raw, slide-driven solo blues from the Mississippi Delta with a haunting, moaning quality.',
        technique: 'Slide (bottleneck) on the fretting hand, plucking with thumb and fingers, open tuning (open D or open G), and vocal-like string bends.',
        detail: 'Delta blues was developed by artists like Robert Johnson and Son House in the early 20th century. The guitarist often performs solo, covering bass, rhythm, and lead simultaneously. Slides let notes "cry," bending between pitches in a way that parallels the blues vocal style. Minor pentatonic phrases are ornamented with blue notes.',
        fretboard: { scale: 'pentatonic minor', progression: '12-bar-blues' },
      },
      {
        id: 'chicago',
        name: 'Chicago Blues',
        what: 'Electric ensemble blues with call-and-response between guitar and vocals, driven by a tight rhythm section.',
        technique: 'Electric single-coil tone, pick-hand muting for staccato punches, string bends up to a whole step, and vibrato applied to sustained notes.',
        detail: 'Chicago blues electrified and urbanised the Delta tradition. Muddy Waters, Buddy Guy, and Freddie King shaped the vocabulary of bends, vibrato, and riffs that underpins virtually all rock guitar. The 12-bar form remains central, but the band context means the guitarist must leave space for vocals and lock in with the drummer.',
        fretboard: { scale: 'pentatonic minor', progression: '12-bar-blues' },
      },
      {
        id: 'texas',
        name: 'Texas Blues',
        what: 'Expansive, swinging blues with a fuller tone and more intricate single-note runs than Chicago style.',
        technique: 'Heavy vibrato, double-stop bends (bending two strings at once), and a wider use of the full blues scale across the neck.',
        detail: 'Texas blues (T-Bone Walker, Stevie Ray Vaughan) blends jazz harmony with raw blues feeling. SRV tuned a half-step down and used heavy strings for thick tone. Players move more freely across the neck, mixing pentatonic minor positions with the blues scale and occasional major-pentatonic licks for the "happy" turnaround feel.',
        fretboard: { scale: 'blues', progression: '12-bar-blues' },
      },
    ],
  },
  {
    id: 'jazz-rnb',
    name: 'Jazz & R&B',
    styles: [
      {
        id: 'swing',
        name: 'Swing / Mainstream Jazz',
        what: 'Four-to-the-bar comping and melodic single-note lines over ii-V-I progressions, the lingua franca of jazz guitar.',
        technique: 'Chord-melody voicings, "Freddie Green" comping (muted quarter-note chords on all four beats), and bebop-phrased single-note runs.',
        detail: 'Swing era jazz guitar (Django Reinhardt, Charlie Christian, Wes Montgomery) established the rhythmic and harmonic vocabulary still taught today. Comping uses extended voicings (7ths, 9ths, 13ths) and voice-leading between chords. Single-note lines follow guide tones and encircle chord tones from a half-step above and below.',
        fretboard: { scale: 'major', progression: 'ii-V-I' },
      },
      {
        id: 'bebop',
        name: 'Bebop',
        what: 'Fast, chromatically complex lines that outline chord changes at high tempos — the intellectual pinnacle of jazz vocabulary.',
        technique: 'Chromatic approach notes, triplet and 16th-note phrasing, and targeting the 3rd or 7th of each chord as melodic anchor.',
        detail: 'Bebop guitarists (Joe Pass, Grant Green) extended jazz harmony with altered chords (7b9, 13#11) and ran long chromatic lines over rapid ii-V-I changes. Practice typically focuses on learning the bebop major and dominant scales, which add chromatic passing tones to smooth eighth-note lines across the bar line.',
        fretboard: { scale: 'major', progression: 'ii-V-I' },
      },
      {
        id: 'gypsy',
        name: 'Gypsy Jazz',
        what: 'Hot-Club swing with a distinctive "rest-stroke" picking attack and rhythmic "la pompe" rhythm guitar.',
        technique: 'Downstroke-dominant rest-stroke picking (close to the bridge), "la pompe" (2-beat comp where the strumming hand rests on the string on beat 1), and Django-style chromatic ornaments.',
        detail: 'Gypsy jazz (manouche) emerged from Romani communities in 1930s Paris. Django Reinhardt\'s pyrotechnic lead lines over "la pompe" rhythm create the signature bounce. Guitars are hollow-body with an oval or D-shaped hole, favoured for their projecting, bright tone in unamplified ensemble settings.',
        fretboard: { scale: 'major', progression: 'ii-V-I' },
      },
      {
        id: 'bossa',
        name: 'Bossa Nova',
        what: 'Brazilian fusion of samba rhythm with cool jazz harmony — subtle, sophisticated, and hypnotically rhythmic.',
        technique: 'Thumb plays a syncopated bass pattern independently while fingers comp chords in a characteristic "samba" pattern on the higher strings.',
        detail: 'Bossa nova (João Gilberto, Baden Powell) distilled samba into a whispered intimacy. The guitarist is both rhythm section and harmonic guide. Chords are rich with major 7ths and 9ths, often voiced on strings 3-5 to leave the bass string open for the thumb. The rhythmic pattern crosses the bar line with a 3+3+2 subdivision feel.',
        fretboard: { scale: 'major', progression: 'ii-V' },
      },
      {
        id: 'funk',
        name: 'Funk',
        what: 'Tight, percussive 16th-note rhythm guitar where silence is as important as the notes — the "chicken pickin\'" of R&B.',
        technique: 'Muted 16th-note strumming ("dead notes") with chord jabs on the strong sub-beats; wah pedal often applied for tonal punctuation.',
        detail: 'Funk guitar (Nile Rodgers, Jimmy Nolen) is rhythmic scaffolding for the band. The guitarist plays short, sharp chord fragments — often 7th or 9th chords — surrounded by muted dead strums. The goal is rhythmic precision and locking tightly with the kick and snare. Less is always more.',
        fretboard: { scale: 'pentatonic minor', progression: 'I7-IV7' },
      },
    ],
  },
  {
    id: 'rock-pop',
    name: 'Rock & Pop',
    styles: [
      {
        id: 'classic-rock',
        name: 'Classic Rock',
        what: 'Power chords, pentatonic lead lines, and tube-amp grit — the sound that defines "guitar music" for most listeners.',
        technique: 'Root-fifth power chords (index and ring/pinky), pentatonic minor box-position soloing, and string bends with vibrato.',
        detail: 'Classic rock (Jimi Hendrix, Led Zeppelin, Eric Clapton) blends blues vocabulary with electric power. Power chords provide rhythmic drive without harmonic ambiguity; the pentatonic minor scale (particularly the "blues box" at the 5th position) is the primary soloing language. Marshall-style amp break-up is integral to the sound.',
        fretboard: { scale: 'pentatonic minor', progression: 'I-IV-V' },
      },
      {
        id: 'punk',
        name: 'Punk',
        what: 'Fast, aggressive power chords with minimal complexity — energy and attitude over technique.',
        technique: 'Downstroke-heavy power chords at tempo, distorted tone with minimal sustain, often with palm muting for chug effect.',
        detail: 'Punk (Ramones, Sex Pistols, The Clash) deliberately stripped guitar playing to its essentials: fast chord changes, loud, compressed distortion, and relentless rhythmic attack. The bVII chord borrowed from parallel minor adds darkness and harmonic interest to otherwise simple I-IV-V frames.',
        fretboard: { scale: 'pentatonic minor', progression: 'I-bVII-IV' },
      },
      {
        id: 'indie',
        name: 'Indie / Alternative',
        what: 'Jangly, arpeggiated clean tones or layered distorted guitars over anthemic pop-rock progressions.',
        technique: 'Arpeggio picking through open or capo\'d chord shapes, post-rock tremolo picking, and reverb/delay for atmospheric texture.',
        detail: 'Indie guitar (The Smiths, Radiohead, Arctic Monkeys) prizes texture and mood over lead-guitar heroics. Johnny Marr\'s jangly style uses inversions and inversely voiced chords to create ringing, chiming tones. Many indie songs revolve around the I-V-vi-IV progression — arguably the most recognisable chord sequence in modern pop.',
        fretboard: { scale: 'major', progression: 'I-V-vi-IV' },
      },
      {
        id: 'math-rock',
        name: 'Math Rock',
        what: 'Interlocking, odd-time guitar parts with angular riffs and clean arpeggios that defy simple genre classification.',
        technique: 'Tapping, hybrid picking, interlocking guitar parts in polyrhythm, and unusual time signatures (7/8, 11/8, 5/4).',
        detail: 'Math rock (Toe, Battles, Yvette Young) treats the guitar as a compositional grid — rhythmic layers that interlock like gears. Players often use fingerstyle or tapping to achieve polyphonic density. Chord choices favour quartal, sus, and add9 voicings over functional triads. Practicing with a metronome in odd time is essential.',
        fretboard: { scale: 'major', progression: 'I-IV-ii-V' },
      },
    ],
  },
  {
    id: 'metal-extreme',
    name: 'Metal & Extreme',
    styles: [
      {
        id: 'heavy',
        name: 'Heavy Metal',
        what: 'Down-tuned riffs, palm-muted gallops, and powerful minor-key harmony with high-gain amplification.',
        technique: 'Palm muting for "chug" riffs, alternate and economy picking for speed, and power chords across all six strings for maximum weight.',
        detail: 'Heavy metal (Black Sabbath, Metallica, Judas Priest) descended from blues-rock but down-tuned and saturated with gain. Tony Iommi\'s tritone-heavy riffs established the "evil" quality of the Aeolian/natural minor mode. Modern metal often uses 7-string guitars for lower register riffs while solos ascend into the upper pentatonic positions.',
        fretboard: { scale: 'natural minor', progression: 'i-bVII-bVI-V' },
      },
      {
        id: 'death',
        name: 'Death Metal',
        what: 'Hyper-fast tremolo picking and blast-beat synchronised riffing in dark Phrygian and chromatic territory.',
        technique: 'Tremolo picking (rapid alternate picking on a single string), sweep arpeggios, and chromatic half-step riff patterns.',
        detail: 'Death metal (Death, Morbid Angel, Cannibal Corpse) pushes speed, precision, and aggression to extremes. The Phrygian mode\'s half-step above the root (bII) is a signature dissonance. Down-tuned to C or B standard, the guitars complement drum blast-beats with tightly synchronised palm-muted riffs and occasional arpeggiated sweeps.',
        fretboard: { scale: 'phrygian', progression: 'i-bII-i' },
      },
      {
        id: 'prog',
        name: 'Progressive Metal',
        what: 'Technically demanding, compositionally complex metal that merges extreme riffing with jazz harmony and orchestral ambition.',
        technique: 'Legato runs (hammer-ons/pull-offs), extended-range guitars (8-string+), polyrhythmic riffing, and clean-to-heavy dynamic contrast.',
        detail: 'Prog metal (Dream Theater, Meshuggah, Tool) values complexity and dynamics equally. Djent (Meshuggah) introduced the concept of heavily palm-muted, syncopated 8-string riffs as rhythmic texture. Tool employs odd meters (5/4, 7/8) alongside thick distorted chords. Soloists blend neoclassical speed with jazz-inflected phrasing.',
        fretboard: { scale: 'phrygian', progression: 'i-bVII-i' },
      },
    ],
  },
  {
    id: 'country-western',
    name: 'Country & Western',
    styles: [
      {
        id: 'honky-tonk',
        name: 'Honky-Tonk',
        what: 'Twangy rhythm guitar and steel-influenced string bends that power the classic Nashville country sound.',
        technique: 'Boom-chuck rhythm (bass note then chord strum), pedal-steel-style note bends with the third finger, and hybrid picking.',
        detail: 'Honky-tonk guitar (Merle Travis, Chet Atkins) blends country simplicity with expressive bends that mimic the pedal steel guitar. The boom-chuck rhythm keeps time while the guitar fills melodic space between vocal phrases. Twang comes from playing close to the bridge and using bright, nickel-wound strings.',
        fretboard: { scale: 'major', progression: 'I-IV-V' },
      },
      {
        id: 'chicken',
        name: 'Chicken Pickin\'',
        what: 'Percussive, clucking hybrid-picked lines that blend country funk with major pentatonic twang.',
        technique: 'Hybrid picking: flatpick on the low strings, middle and ring fingers snap strings sharply to create a popping "cluck" tone.',
        detail: 'Chicken pickin\' (Albert Lee, Brad Paisley, Brent Mason) is the defining lick style of modern Nashville session guitar. The middle finger snaps strings so they slap the frets, creating a percussive attack. Lines combine major pentatonic scale patterns with chromatic passing tones and string bends borrowed from steel guitar.',
        fretboard: { scale: 'pentatonic major', progression: 'I-IV-V' },
      },
      {
        id: 'western-swing',
        name: 'Western Swing',
        what: 'Jazz-inflected country from the Texas dance-hall tradition — complex chords, swinging eighth notes, and fiddle-inspired improvisation.',
        technique: 'Chord-melody jazz voicings (6ths, 9ths, diminished) over country rhythms, and scalar improvisation borrowing from jazz soloing.',
        detail: 'Western swing (Bob Wills and his Texas Playboys) brought jazz harmony into the country idiom. The I-VI-ii-V "turnaround" progression comes straight from the jazz tradition. Electric lead guitars took on the role previously held by the fiddle, playing hot single-note solos over the swinging band. Jazz vocalists were common.',
        fretboard: { scale: 'major', progression: 'I-VI-ii-V' },
      },
    ],
  },
];

// Flat Map of id → style object (with familyName added)
export const kStyleById = new Map();
for (const family of kStyleFamilies) {
  for (const style of family.styles) {
    kStyleById.set(style.id, { ...style, familyName: family.name });
  }
}

// Map of progression string → array of Roman numeral strings
export const kProgDegrees = {
  'I-IV-V':         ['I', 'IV', 'V'],
  '12-bar-blues':   ['I','I','I','I','IV','IV','I','I','V','IV','I','V'],
  'ii-V-I':         ['ii', 'V', 'I'],
  'ii-V':           ['ii', 'V'],
  'I-V-vi-IV':      ['I', 'V', 'vi', 'IV'],
  'i-bVII-bVI':     ['i', 'bVII', 'bVI'],
  'i-bVII-IV-i':    ['i', 'bVII', 'IV', 'i'],
  'i-bVII-bVI-V':   ['i', 'bVII', 'bVI', 'V'],
  'i-bII-i':        ['i', 'bII', 'i'],
  'i-bVII-i':       ['i', 'bVII', 'i'],
  'I-bVII-IV':      ['I', 'bVII', 'IV'],
  'I-IV-ii-V':      ['I', 'IV', 'ii', 'V'],
  'I-VI-ii-V':      ['I', 'VI', 'ii', 'V'],
  'I7-IV7':         ['I7', 'IV7'],
};
