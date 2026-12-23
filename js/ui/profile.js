// Profile tab UI
import { Progress } from '../logic/progress.js';
import { kPhases, allLessons } from '../data/lessons.js';

export function initProfile() {
  _render();
}

function _render() {
  const pane = document.getElementById('profile-pane');
  const p = Progress;
  const completed = p.completed();
  const total = allLessons().length;
  const done = completed.size;
  const tools = p.toolsUsed().size;
  const streak = p.streak().count;
  const minutes = p.practiceMinutes();
  const since = _fmtDate(p.memberSince());
  const trainerS = p.trainerScore();
  const earS = p.earScore();

  pane.innerHTML = `
    <div class="profile-header">
      <div class="profile-avatar">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
      </div>
      <div>
        <div class="profile-name">GUITARIST</div>
        <div class="profile-since">Member since ${since}</div>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-value">${done}<span class="stat-suffix">/${total}</span></div>
        <div class="stat-label">Lessons done</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${tools}<span class="stat-suffix">/8</span></div>
        <div class="stat-label">Tools explored</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${minutes}<span class="stat-suffix"> min</span></div>
        <div class="stat-label">Practice time</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${streak}</div>
        <div class="stat-label">🔥 Day streak</div>
      </div>
    </div>

    <div class="progress-section">
      <div class="progress-section-title">Course Progress</div>
      ${kPhases.map(ph => {
        const phLessons = ph.sections.flatMap(s => s.lessons);
        const phDone = phLessons.filter(l => p.isDone(l.id)).length;
        const pct = phLessons.length ? phDone / phLessons.length : 0;
        return `<div class="progress-row">
          <div class="progress-row-header">
            <span>${ph.label} — ${ph.subtitle}</span>
            <span style="color:var(--muted)">${phDone}/${phLessons.length}</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" style="width:${Math.round(pct*100)}%"></div>
          </div>
        </div>`;
      }).join('')}
    </div>

    <div class="progress-section">
      <div class="progress-section-title">Trainer Stats</div>
      <div class="progress-row">
        <div class="progress-row-header">
          <span>Fretboard trainer accuracy</span>
          <span style="color:var(--amber)">${trainerS.total ? trainerS.accuracy + '%' : '–'}</span>
        </div>
        ${trainerS.total ? `<div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${trainerS.accuracy}%"></div></div>` : ''}
      </div>
      <div class="progress-row" style="margin-bottom:0">
        <div class="progress-row-header">
          <span>Ear training accuracy</span>
          <span style="color:var(--amber)">${earS.total ? earS.accuracy + '%' : '–'}</span>
        </div>
        ${earS.total ? `<div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${earS.accuracy}%"></div></div>` : ''}
      </div>
    </div>

    <div class="danger-zone">
      <div style="font-size:12px;color:var(--muted)">Practice data is stored locally in this browser.</div>
      <button class="reset-btn" id="reset-btn">Reset all progress</button>
    </div>`;

  document.getElementById('reset-btn').addEventListener('click', () => {
    if (confirm('Reset all progress? This cannot be undone.')) {
      Progress.reset();
      location.reload(); // the course ticks and trainer scores are drawn from the old data
    }
  });
}

function _fmtDate(iso) {
  try {
    const d = new Date(iso + 'T00:00'); // without a time it is read as UTC, the day before in the Americas
    return d.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
  } catch { return iso; }
}
