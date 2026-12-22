// Progress — localStorage, no DOM references

const K = {
  completed:       'fb_completed',
  streak:          'fb_streak',
  toolsUsed:       'fb_tools_used',
  since:           'fb_member_since',
  practiceMinutes: 'fb_practice_minutes',
  trainerScore:    'fb_trainer_score',
  earScore:        'fb_ear_score',
};

// The user's own calendar day, not the UTC one
function today() {
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

export const Progress = {
  init() {
    if (!localStorage.getItem(K.since)) save(K.since, today());
  },

  // Lessons
  completed()       { return new Set(load(K.completed, [])); },
  isDone(id)        { return this.completed().has(id); },
  toggleDone(id) {
    const set = this.completed();
    if (set.has(id)) { set.delete(id); }
    else             { set.add(id); this._touchStreak(); }
    save(K.completed, [...set]);
  },

  // Tools
  markToolUsed(tool) {
    const set = new Set(load(K.toolsUsed, []));
    set.add(tool);
    save(K.toolsUsed, [...set]);
  },
  toolsUsed() {
    const oldNames = { chords:'chordLib', scales:'scaleExplorer', circle:'cof' };
    return new Set(load(K.toolsUsed, []).map(id => oldNames[id] ?? id));
  },

  // Streak
  streak() {
    const s = load(K.streak, { count: 0, lastDate: '' });
    const missed = s.lastDate && (new Date(today()) - new Date(s.lastDate)) / 86400000 > 1;
    return missed ? { count: 0, lastDate: s.lastDate } : s;
  },
  _touchStreak() {
    const t = today();
    const s = this.streak();
    if (s.lastDate >= t) return; // later than today only if an older version saved the UTC day
    const diff = s.lastDate
      ? (new Date(t) - new Date(s.lastDate)) / 86400000
      : 999;
    save(K.streak, { count: diff === 1 ? s.count + 1 : 1, lastDate: t });
  },

  // Practice minutes
  addPracticeMinutes(n) {
    if (n <= 0) return;
    save(K.practiceMinutes, (load(K.practiceMinutes, 0) | 0) + n);
    this._touchStreak();
  },
  practiceMinutes()     { return load(K.practiceMinutes, 0); },

  // Trainer scores
  recordTrainer(correct) {
    const s = load(K.trainerScore, { correct: 0, total: 0 });
    s.total++;
    if (correct) s.correct++;
    s.accuracy = s.total ? Math.round(s.correct / s.total * 100) : 0;
    save(K.trainerScore, s);
  },
  trainerScore() { return load(K.trainerScore, { correct: 0, total: 0, accuracy: 0 }); },

  // Ear training scores
  recordEar(correct) {
    const s = load(K.earScore, { correct: 0, total: 0 });
    s.total++;
    if (correct) s.correct++;
    s.accuracy = s.total ? Math.round(s.correct / s.total * 100) : 0;
    save(K.earScore, s);
  },
  earScore() { return load(K.earScore, { correct: 0, total: 0, accuracy: 0 }); },

  // Meta
  memberSince() { return load(K.since, today()); },

  reset() {
    [K.completed, K.streak, K.toolsUsed, K.practiceMinutes, K.trainerScore, K.earScore]
      .forEach(k => localStorage.removeItem(k));
  },
};
