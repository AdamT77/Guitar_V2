// Central state + tab router
import { Progress } from '../logic/progress.js';
import { Metronome } from '../logic/metronome.js';
import { drawStrip } from './draw.js';
import { initCourse } from './course.js';
import { initTools, pauseTools, resumeTools } from './tools.js';
import { initPractice } from './practice.js';
import { initProfile } from './profile.js';
import { initMetronomeUI } from './metronome-ui.js';

export const state = {
  tab: 'course',
  course: { phaseIdx: 0, sectionIdx: 0, lessonIdx: 0 },
  tools:  { panel: 'chordLib' },
  practice: { routineId: 'beginner', step: 0, running: false, elapsed: 0 },
};

const _listeners = {};
export function on(event, fn) {
  (_listeners[event] ??= []).push(fn);
}
export function emit(event, data) {
  (_listeners[event] ?? []).forEach(fn => fn(data));
}

export function setState(patch) {
  Object.assign(state, patch);
  emit('stateChange', state);
}

// ── Tab routing ───────────────────────────────────────────────────
const TABS = ['course', 'tools', 'practice', 'profile'];

export function activateTab(id) {
  if (id !== state.tab) id === 'tools' ? resumeTools() : pauseTools();
  state.tab = id;
  document.querySelectorAll('.nav-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === id);
  });
  document.querySelectorAll('.tab-pane').forEach(p => {
    p.classList.toggle('active', p.id === `${id}-pane`);
  });
  // Both show progress that other tabs change
  if (id === 'profile')  initProfile();
  if (id === 'practice') document.getElementById('streak-num').textContent = Progress.streak().count;
}

// ── Fretboard strip ───────────────────────────────────────────────
function initStrip() {
  const canvas = document.getElementById('strip-canvas');
  const ctx = canvas.getContext('2d');
  function resize() {
    canvas.width = canvas.offsetWidth * devicePixelRatio;
    canvas.height = canvas.offsetHeight * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    drawStrip(ctx, canvas.offsetWidth, canvas.offsetHeight);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
}

// ── Boot ──────────────────────────────────────────────────────────
export function boot() {
  Progress.init();
  initStrip();
  initMetronomeUI();
  initCourse();
  initTools();
  initPractice();
  initProfile();

  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab));
  });

  // Cross-tab navigation event (e.g. from Styles Explorer "Try it" button)
  document.addEventListener('app:nav', ({ detail: { tab, panel, preset } }) => {
    activateTab(tab);
    if (panel) {
      import('./tools.js').then(m => m.switchPanel(panel));
    }
    if (preset) {
      setTimeout(() => document.dispatchEvent(new CustomEvent('ifb:preset', { detail: preset })), 60);
    }
  });

  activateTab('course');
}
