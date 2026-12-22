// Tools tab — panel shell + selector
import { initChordLib }         from './panels/chordLib.js';
import { initScaleExplorer }    from './panels/scaleExplorer.js';
import { initCoF }              from './panels/cof.js';
import { initTrainer,           pauseTrainer,       resumeTrainer       } from './panels/trainer.js';
import { initEarTraining }      from './panels/earTraining.js';
import { initTuner,             pauseTuner,         resumeTuner         } from './panels/tuner.js';
import { initChordPractice,     pauseChordPractice                      } from './panels/chordPractice.js';
import { initInteractiveFretboard } from './panels/interactiveFretboard.js';
import { Progress } from '../logic/progress.js';

const PAUSE  = { trainer: pauseTrainer, tuner: pauseTuner, chordPractice: pauseChordPractice };
const RESUME = { trainer: resumeTrainer, tuner: resumeTuner };

let _activePanel = null;

// Called when the Tools tab is left and entered, so the microphone is not left on
export function pauseTools()  { PAUSE[_activePanel]?.(); }
export function resumeTools() { RESUME[_activePanel]?.(); }

export function initTools() {
  initInteractiveFretboard();
  initChordLib();
  initScaleExplorer();
  initCoF();
  initTrainer();
  initEarTraining();
  initTuner();
  initChordPractice();

  document.querySelectorAll('.panel-btn').forEach(btn => {
    btn.addEventListener('click', () => switchPanel(btn.dataset.panel));
  });

  switchPanel('chordLib', false);
}

export function switchPanel(id, track = true) {
  if (track) Progress.markToolUsed(id);
  // Pause the panel we're leaving
  if (_activePanel && _activePanel !== id) {
    PAUSE[_activePanel]?.();
  }

  _activePanel = id;

  document.querySelectorAll('.panel-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.panel === id)
  );
  document.querySelectorAll('.panel-pane').forEach(p =>
    p.classList.toggle('active', p.id === `panel-${id}`)
  );

  // Resume the panel we're entering (restores mic if it was enabled)
  RESUME[id]?.();
}
