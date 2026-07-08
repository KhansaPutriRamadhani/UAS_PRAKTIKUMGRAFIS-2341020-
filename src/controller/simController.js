export function createSimController({ stages, onStageChange, onFinish }) {
  let currentStage = -1;
  let autoPlayTimer = null;
  let autoPlayInterval = 5000;
  let started = false;

  function goTo(index) {
    if (index < 0 || index >= stages.length) return;
    currentStage = index;
    onStageChange(currentStage);
  }

  function next() {
    if (currentStage < stages.length - 1) {
      currentStage++;
      onStageChange(currentStage);
    } else {
      stopAutoPlay();
      onFinish();
    }
  }

  function prev() {
    if (currentStage > 0) {
      goTo(currentStage - 1);
    }
  }

  function start() {
    if (started) return;
    started = true;
    currentStage = -1;
    //onStageChange(currentStage);
  }

  function reset() {
    stopAutoPlay();
    started = false;
    currentStage = -1;
  }

  function startAutoPlay() {
    stopAutoPlay();
    autoPlayTimer = setInterval(() => {
      next();
    }, autoPlayInterval);
  }

  function stopAutoPlay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  function setAutoPlay(enabled) {
    if (enabled) startAutoPlay();
    else stopAutoPlay();
  }

  function setAutoPlayInterval(ms) {
    autoPlayInterval = ms;
    if (autoPlayTimer) startAutoPlay(); // restart dengan interval baru
  }

  return {
    start,
    next,
    prev,
    reset,
    goTo,
    setAutoPlay,
    setAutoPlayInterval,
    getCurrentStage: () => currentStage
  };
}
