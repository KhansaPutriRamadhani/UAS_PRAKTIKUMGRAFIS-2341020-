import './style.css';
import { stages } from './model/organData.js';
import {
  initScene,
  startSimulation,
  goToStage,
  resetScene,
  setRotationSpeed,
  setBodyOpacity,
  setParticlesEnabled
} from './view/sceneView.js';
import {
  initUI,
  hideOverlay,
  updateStageUI,
  showCompletionUI,
  resetUI
} from './view/uiView.js';
import { createSimController } from './controller/simController.js';
import { initInputController } from './controller/inputController.js';

initScene();

const sim = createSimController({
  stages,
  onStageChange: (index) => {
    goToStage(index);
    updateStageUI(index, stages);
  },
  onFinish: showCompletionUI
});

initUI({
  onStart: () => {
    hideOverlay();
    startSimulation();
    sim.start();
  },
  onNext: () => sim.next(),
  onPrev: () => sim.prev(),
  onReset: () => {
    sim.reset();
    resetScene();
    resetUI();
  },
  onRotationSpeedChange: setRotationSpeed,
  onOpacityChange: setBodyOpacity,
  onParticlesToggle: setParticlesEnabled,
  onAutoPlayToggle: (enabled) => sim.setAutoPlay(enabled),
  onAutoPlayIntervalChange: (ms) => sim.setAutoPlayInterval(ms)
});

initInputController({
  onNext: () => sim.next(),
  onPrev: () => sim.prev(),
  onReset: () => {
    sim.reset();
    resetScene();
    resetUI();
  }
});