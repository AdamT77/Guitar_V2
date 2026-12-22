// Tuner panel — user selects a string, mic locks to that string's target frequency
import { PitchEngine }  from '../../logic/pitch.js';
import { playCorrect }  from '../../logic/audio.js';

// freq values: 440 * 2^((midi-69)/12)
const TUNINGS = {
  'Standard':    [
    { n:'E2',  f:82.41,  m:40 }, { n:'A2',  f:110.00, m:45 },
    { n:'D3',  f:146.83, m:50 }, { n:'G3',  f:196.00, m:55 },
    { n:'B3',  f:246.94, m:59 }, { n:'E4',  f:329.63, m:64 },
  ],
  'Drop D':      [
    { n:'D2',  f:73.42,  m:38 }, { n:'A2',  f:110.00, m:45 },
    { n:'D3',  f:146.83, m:50 }, { n:'G3',  f:196.00, m:55 },
    { n:'B3',  f:246.94, m:59 }, { n:'E4',  f:329.63, m:64 },
  ],
  'Eb Standard': [
    { n:'Eb2', f:77.78,  m:39 }, { n:'Ab2', f:103.83, m:44 },
    { n:'Db3', f:138.59, m:49 }, { n:'Gb3', f:185.00, m:54 },
    { n:'Bb3', f:233.08, m:58 }, { n:'Eb4', f:311.13, m:63 },
  ],
  'Open G':      [
    { n:'D2',  f:73.42,  m:38 }, { n:'G2',  f:98.00,  m:43 },
    { n:'D3',  f:146.83, m:50 }, { n:'G3',  f:196.00, m:55 },
    { n:'B3',  f:246.94, m:59 }, { n:'D4',  f:293.66, m:62 },
  ],
  'Open D':      [
    { n:'D2',  f:73.42,  m:38 }, { n:'A2',  f:110.00, m:45 },
    { n:'D3',  f:146.83, m:50 }, { n:'F#3', f:185.00, m:54 },
    { n:'A3',  f:220.00, m:57 }, { n:'D4',  f:293.66, m:62 },
  ],
  'Open E':      [
    { n:'E2',  f:82.41,  m:40 }, { n:'B2',  f:123.47, m:47 },
    { n:'E3',  f:164.81, m:52 }, { n:'G#3', f:207.65, m:56 },
    { n:'B3',  f:246.94, m:59 }, { n:'E4',  f:329.63, m:64 },
  ],
  'DADGAD':      [
    { n:'D2',  f:73.42,  m:38 }, { n:'A2',  f:110.00, m:45 },
    { n:'D3',  f:146.83, m:50 }, { n:'G3',  f:196.00, m:55 },
    { n:'A3',  f:220.00, m:57 }, { n:'D4',  f:293.66, m:62 },
  ],
  'Drop C':      [
    { n:'C2',  f:65.41,  m:36 }, { n:'G2',  f:98.00,  m:43 },
    { n:'C3',  f:130.81, m:48 }, { n:'F3',  f:174.61, m:53 },
    { n:'A3',  f:220.00, m:57 }, { n:'D4',  f:293.66, m:62 },
  ],
};

let _active = false;
let _micEnabled = false;
let _subscribed = false;
let _selectedIdx = null;
let _currentTuning = 'Standard';
let _strings = TUNINGS['Standard'];
let _inTuneFrames = 0;  // consecutive in-tune frames; ding fires at threshold
let _dingFired = false; // prevent repeat dings until string goes out of tune
let _tuned = [];        // per-string confirmed-in-tune flags; persists until panel reset

export function initTuner() {
  _tuned = new Array(6).fill(false);
  _render(document.getElementById('panel-tuner'));
}

function _render(pane) {
  pane.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">TUNER</div>
      <div class="panel-subtitle">Pick your tuning, select a string, then tune to the needle</div>
    </div>

    <div id="tuner-mic-prompt" style="text-align:center;padding:32px 0">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" stroke-width="1.5" style="display:block;margin:0 auto 16px">
        <rect x="9" y="2" width="6" height="11" rx="3"/>
        <path d="M5 10a7 7 0 0 0 14 0M12 19v3M8 22h8"/>
      </svg>
      <p style="color:var(--muted);margin-bottom:20px">Microphone needed for pitch detection.</p>
      <button class="btn primary" id="tuner-enable-mic">Enable microphone</button>
    </div>

    <div id="tuner-ui" style="display:none">

      <!-- Tuning presets -->
      <div style="margin-bottom:20px">
        <div class="label-sm" style="margin-bottom:10px">TUNING</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px" id="tuner-preset-btns">
          ${Object.keys(TUNINGS).map((k, i) => `
            <button class="btn tuner-preset-btn" data-tuning="${k}"
              style="${i === 0 ? 'border-color:var(--amber);background:var(--amber-dim);color:var(--amber)' : ''}">${k}</button>
          `).join('')}
        </div>
      </div>

      <!-- String selector -->
      <div style="margin-bottom:20px">
        <div class="label-sm" style="margin-bottom:10px">SELECT STRING TO TUNE</div>
        <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px" id="tuner-strings"></div>
      </div>

      <!-- No string selected placeholder -->
      <div id="tuner-no-string" class="card" style="text-align:center;padding:32px;color:var(--muted);font-size:14px">
        ↑ Select a string above to start tuning
      </div>

      <!-- Meter (shown once a string is selected) -->
      <div id="tuner-meter" class="card" style="display:none;text-align:center;padding:32px;margin-bottom:16px">
        <div id="tuner-target-label" style="font-size:11px;color:var(--muted);margin-bottom:4px;letter-spacing:.06em;text-transform:uppercase"></div>
        <div id="tuner-note" style="font-family:var(--font-display);font-size:96px;line-height:1;color:var(--cream)">–</div>
        <div id="tuner-freq" style="font-size:13px;color:var(--muted);margin-top:4px"></div>

        <div style="position:relative;max-width:320px;margin:20px auto 0">
          <div style="height:8px;background:var(--border);border-radius:4px;position:relative">
            <div style="position:absolute;left:50%;width:2px;height:20px;background:var(--muted);top:-6px;transform:translateX(-50%)"></div>
            <div id="tuner-needle" style="position:absolute;top:-8px;width:20px;height:20px;border-radius:50%;background:var(--muted);transform:translateX(-50%);left:50%;transition:left .08s,background .15s"></div>
          </div>
          <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:11px;color:var(--muted)">
            <span>♭ Flat</span><span>In tune</span><span>Sharp ♯</span>
          </div>
        </div>

        <div id="tuner-status" style="margin-top:20px;font-size:14px;color:var(--muted)">Play the string</div>
      </div>

      <div style="display:flex;gap:8px;margin-top:4px">
        <button class="btn" id="tuner-reset">↺ Reset strings</button>
        <button class="btn" id="tuner-stop">Stop tuner</button>
      </div>
    </div>`;

  document.getElementById('tuner-enable-mic').addEventListener('click', _enableMic);
  document.getElementById('tuner-reset')?.addEventListener('click', _resetStrings);
  document.getElementById('tuner-stop')?.addEventListener('click', _stopTuner);

  document.querySelectorAll('.tuner-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      _currentTuning = btn.dataset.tuning;
      _strings = TUNINGS[_currentTuning];
      _selectedIdx = null;
      _tuned = new Array(_strings.length).fill(false);
      document.querySelectorAll('.tuner-preset-btn').forEach(b => {
        b.style.borderColor = '';
        b.style.background  = '';
        b.style.color       = '';
      });
      btn.style.borderColor = 'var(--amber)';
      btn.style.background  = 'var(--amber-dim)';
      btn.style.color       = 'var(--amber)';
      _renderStrings();
      document.getElementById('tuner-meter').style.display    = 'none';
      document.getElementById('tuner-no-string').style.display = '';
    });
  });

  _renderStrings();
}

function _renderStrings() {
  const container = document.getElementById('tuner-strings');
  if (!container) return;
  container.innerHTML = _strings.map((s, i) => `
    <button class="btn tuner-str-btn" data-idx="${i}" style="text-align:center;padding:10px 4px;flex-direction:column;gap:2px">
      <div style="font-size:10px;color:var(--muted)">String ${6 - i}</div>
      <div style="font-family:var(--font-display);font-size:22px">${s.n.slice(0, -1)}</div>
      <div style="font-size:10px;color:var(--muted)">${Math.round(s.f)} Hz</div>
    </button>
  `).join('');

  container.querySelectorAll('.tuner-str-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      _selectedIdx = parseInt(btn.dataset.idx);
      // Restore confirmed-green buttons; clear the rest
      container.querySelectorAll('.tuner-str-btn').forEach((b, bi) => {
        if (_tuned[bi]) {
          b.style.borderColor = 'var(--green)';
          b.style.background  = '#1a3a2a';
          b.style.color       = 'var(--green)';
        } else {
          b.style.borderColor = '';
          b.style.background  = '';
          b.style.color       = '';
        }
      });
      // Highlight the selected string amber (or keep green if already tuned)
      if (!_tuned[_selectedIdx]) {
        btn.style.borderColor = 'var(--amber)';
        btn.style.background  = 'var(--amber-dim)';
        btn.style.color       = 'var(--amber)';
      }

      _inTuneFrames = 0;
      _dingFired    = false;
      const target = _strings[_selectedIdx];
      document.getElementById('tuner-meter').style.display    = '';
      document.getElementById('tuner-no-string').style.display = 'none';
      document.getElementById('tuner-target-label').textContent =
        `Target: ${target.n}  ·  ${target.f.toFixed(2)} Hz`;
      document.getElementById('tuner-note').textContent   = '–';
      document.getElementById('tuner-note').style.color   = 'var(--cream)';
      document.getElementById('tuner-freq').textContent   = '';
      document.getElementById('tuner-status').textContent = 'Play the string';
      document.getElementById('tuner-needle').style.left  = '50%';
      document.getElementById('tuner-needle').style.background = 'var(--muted)';
    });
  });
}

function _resetStrings() {
  _tuned = new Array(_strings.length).fill(false);
  _inTuneFrames = 0;
  _dingFired    = false;
  _selectedIdx  = null;
  // Clear all string button styles back to default
  document.querySelectorAll('.tuner-str-btn').forEach(b => {
    b.style.borderColor = '';
    b.style.background  = '';
    b.style.color       = '';
  });
  // Hide meter, show placeholder
  const meter = document.getElementById('tuner-meter');
  const ns    = document.getElementById('tuner-no-string');
  if (meter) meter.style.display = 'none';
  if (ns)    ns.style.display    = '';
}

function _stopTuner() {
  _active = false;
  _micEnabled = false;
  PitchEngine.stop();
  document.getElementById('tuner-ui').style.display       = 'none';
  document.getElementById('tuner-mic-prompt').style.display = '';
}

async function _enableMic() {
  const result = await PitchEngine.start();
  if (result.cancelled) return;
  if (!result.ok) { alert(`Mic error: ${result.error}`); return; }

  document.getElementById('tuner-mic-prompt').style.display = 'none';
  document.getElementById('tuner-ui').style.display         = '';
  _active = true;
  _micEnabled = true;

  if (_subscribed) return;
  _subscribed = true;
  PitchEngine.on('pitch', e => {
    if (!_active || _selectedIdx === null) return;

    const noteEl   = document.getElementById('tuner-note');
    const freqEl   = document.getElementById('tuner-freq');
    const needle   = document.getElementById('tuner-needle');
    const statusEl = document.getElementById('tuner-status');
    if (!noteEl) return;

    const target = _strings[_selectedIdx];

    if (e.hz > 0) {
      const cents = Math.round(1200 * Math.log2(e.hz / target.f));
      const clamped = Math.max(-50, Math.min(50, cents));
      const pct = 50 + clamped;

      noteEl.textContent = e.note || '–';
      freqEl.textContent = `${e.hz.toFixed(1)} Hz`;
      needle.style.left  = `${Math.max(5, Math.min(95, pct))}%`;

      const inTune = Math.abs(cents) < 8;
      const close  = Math.abs(cents) < 25;
      needle.style.background = inTune ? 'var(--green)' : (close ? 'var(--amber)' : 'var(--red)');
      noteEl.style.color      = inTune ? 'var(--green)' : 'var(--cream)';
      statusEl.textContent    = inTune
        ? 'In tune ✓'
        : cents < 0
          ? `${Math.abs(cents)}¢ flat — tune up ↑`
          : `${cents}¢ sharp — tune down ↓`;

      // Highlight selected string button green when in tune; ding once per entry.
      // Once confirmed (ding fired), button stays green until tuning changes or panel reopens.
      const strBtn = document.querySelector(`.tuner-str-btn[data-idx="${_selectedIdx}"]`);
      if (inTune) {
        _inTuneFrames++;
        if (strBtn) {
          strBtn.style.borderColor = 'var(--green)';
          strBtn.style.background  = '#1a3a2a';
          strBtn.style.color       = 'var(--green)';
        }
        if (_inTuneFrames >= 4 && !_dingFired) {
          _dingFired = true;
          _tuned[_selectedIdx] = true;
          playCorrect();
        }
      } else {
        _inTuneFrames = 0;
        _dingFired = false;
        // Only revert button color if this string hasn't been confirmed yet
        if (!_tuned[_selectedIdx] && strBtn) {
          strBtn.style.borderColor = 'var(--amber)';
          strBtn.style.background  = 'var(--amber-dim)';
          strBtn.style.color       = 'var(--amber)';
        }
      }
    } else {
      noteEl.textContent          = '–';
      noteEl.style.color          = 'var(--cream)';
      freqEl.textContent          = '';
      needle.style.left           = '50%';
      needle.style.background     = 'var(--muted)';
      statusEl.textContent        = 'Play the string';
    }
  });
}

export function pauseTuner() {
  _active = false;
  PitchEngine.stop();
}

export function resumeTuner() {
  if (_micEnabled) PitchEngine.start().then(r => { if (r.ok) _active = true; });
}
