// ============================================================
// uiView.js — VIEW (DOM & GUI)
// Semua manipulasi DOM (overlay, panel info, progress bar) dan
// panel pengaturan (lil-gui) ada di sini. File ini tidak tahu
// apa-apa soal three.js ataupun state simulasi — semua state
// masuk lewat parameter/callback.
// ============================================================

import GUI from 'lil-gui';
import { defaultSettings } from '../model/organData.js';

let elements = {};

export function initUI({
  onStart,
  onNext,
  onPrev,
  onReset,
  onRotationSpeedChange,
  onOpacityChange,
  onParticlesToggle,
  onAutoPlayToggle,
  onAutoPlayIntervalChange
}) {
  elements = {
    overlay: document.getElementById('overlay'),
    startBtn: document.getElementById('startBtn'),
    infoPanel: document.getElementById('infoPanel'),
    stageCounter: document.getElementById('stageCounter'),
    organTitle: document.getElementById('organTitle'),
    organText: document.getElementById('organText'),
    nextBtn: document.getElementById('nextBtn'),
    prevBtn: document.getElementById('prevBtn'),
    resetBtn: document.getElementById('resetBtn'),
    progressBar: document.getElementById('progressBar')
  };

  elements.startBtn.addEventListener('click', onStart);
  elements.nextBtn.addEventListener('click', onNext);
  if (elements.prevBtn) elements.prevBtn.addEventListener('click', onPrev);
  if (elements.resetBtn) elements.resetBtn.addEventListener('click', onReset);

  buildSettingsGui({
    onRotationSpeedChange,
    onOpacityChange,
    onParticlesToggle,
    onAutoPlayToggle,
    onAutoPlayIntervalChange
  });
}

function buildSettingsGui({
  onRotationSpeedChange,
  onOpacityChange,
  onParticlesToggle,
  onAutoPlayToggle,
  onAutoPlayIntervalChange
}) {
  const gui = new GUI({ title: '⚙ Pengaturan Simulasi' });
  const settings = { ...defaultSettings };

  gui
    .add(settings, 'rotationSpeed', 0, 0.02, 0.001)
    .name('Kecepatan Rotasi')
    .onChange(onRotationSpeedChange);

  gui
    .add(settings, 'bodyOpacity', 0.05, 1, 0.05)
    .name('Transparansi Tubuh')
    .onChange(onOpacityChange);

  gui
    .add(settings, 'showParticles')
    .name('Efek Partikel')
    .onChange(onParticlesToggle);

  gui
    .add(settings, 'autoPlay')
    .name('Mode Otomatis')
    .onChange(onAutoPlayToggle);

  gui
    .add(settings, 'autoPlayInterval', 2000, 10000, 500)
    .name('Interval Otomatis (ms)')
    .onChange(onAutoPlayIntervalChange);

  return gui;
}

export function showOverlay() {
  elements.overlay.style.opacity = '1';
  elements.overlay.style.display = 'flex';
}

export function hideOverlay() {
  elements.overlay.style.opacity = '0';
  setTimeout(() => {
    elements.overlay.style.display = 'none';
  }, 500);
}

export function updateStageUI(index, stages, startIndex = 0) {
  const stage = stages[index];
  if (!stage) return;

  const totalRelevant = stages.length - startIndex;
  const relativeIndex = index - startIndex + 1;

  elements.infoPanel.style.display = 'block';
  elements.stageCounter.innerHTML = `Tahap ${relativeIndex} dari ${totalRelevant}`;
  elements.organTitle.innerHTML = `${stage.icon} ${stage.title}`;
  elements.organText.innerHTML = stage.text;

  if (elements.progressBar) {
    const pct = (relativeIndex / totalRelevant) * 100;
    elements.progressBar.style.width = `${pct}%`;
  }

  elements.nextBtn.disabled = false;
  elements.nextBtn.innerText = 'Selanjutnya ➜';

  if (elements.prevBtn) {
    elements.prevBtn.disabled = index <= startIndex;
  }
}

export function showCompletionUI() {
  elements.nextBtn.innerText = 'Simulasi Selesai ✔';
  elements.nextBtn.disabled = true;
}

export function resetUI() {
  showOverlay();
  elements.infoPanel.style.display = 'none';
  if (elements.progressBar) elements.progressBar.style.width = '0%';
  elements.nextBtn.disabled = false;
  elements.nextBtn.innerText = 'Selanjutnya ➜';
}