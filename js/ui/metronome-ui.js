// Metronome popover UI
import { Metronome } from '../logic/metronome.js';

export function initMetronomeUI() {
  const btn      = document.getElementById('metro-btn');
  const popover  = document.getElementById('metro-popover');
  const playBtn  = document.getElementById('metro-play');
  const slider   = document.getElementById('metro-slider');
  const numEl    = document.getElementById('metro-bpm');
  const minusBtn = document.getElementById('metro-minus');
  const plusBtn  = document.getElementById('metro-plus');
  const dots     = document.querySelectorAll('.metro-beat-dot');
  const presets  = document.querySelectorAll('.metro-preset');

  function updateBpmDisplay(bpm) {
    numEl.textContent = bpm;
    slider.value = bpm;
    presets.forEach(p => p.classList.toggle('active', +p.dataset.bpm === bpm));
  }

  function syncPlayState(playing) {
    playBtn.classList.toggle('playing', playing);
    playBtn.innerHTML = playing
      ? '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
      : '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>';
    btn.classList.toggle('playing', playing);
  }

  // Metronome events
  Metronome.on('beat', e => {
    btn.classList.add('beat');
    setTimeout(() => btn.classList.remove('beat'), 80);
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === e.beat);
    });
  });
  Metronome.on('state', e => syncPlayState(e.playing));
  Metronome.on('bpm', e => updateBpmDisplay(e.bpm));

  // Controls
  btn.addEventListener('click', e => {
    e.stopPropagation();
    popover.classList.toggle('open');
  });
  document.addEventListener('click', e => {
    if (!popover.contains(e.target) && e.target !== btn) {
      popover.classList.remove('open');
    }
  });

  playBtn.addEventListener('click', () => Metronome.toggle());

  slider.addEventListener('input', () => {
    updateBpmDisplay(Metronome.setBpm(+slider.value));
  });

  minusBtn.addEventListener('click', () => {
    updateBpmDisplay(Metronome.setBpm(Metronome.bpm - 1));
  });
  plusBtn.addEventListener('click', () => {
    updateBpmDisplay(Metronome.setBpm(Metronome.bpm + 1));
  });

  presets.forEach(p => {
    p.addEventListener('click', () => updateBpmDisplay(Metronome.setBpm(+p.dataset.bpm)));
  });

  updateBpmDisplay(Metronome.bpm);
  syncPlayState(false);
}
