// ============================================================
// inputController.js — CONTROLLER
// Kontrol keyboard untuk navigasi simulasi:
//   → / D / Space : tahap berikutnya
//   ← / A         : tahap sebelumnya
//   R             : reset simulasi
// Kontrol mouse (drag rotate + scroll zoom) ditangani oleh
// OrbitControls di sceneView.js.
// ============================================================

export function initInputController({ onNext, onPrev, onReset }) {
  window.addEventListener('keydown', (e) => {
    switch (e.code) {
      case 'ArrowRight':
      case 'KeyD':
      case 'Space':
        e.preventDefault();
        onNext();
        break;

      case 'ArrowLeft':
      case 'KeyA':
        onPrev();
        break;

      case 'KeyR':
        onReset();
        break;

      default:
        break;
    }
  });
}
