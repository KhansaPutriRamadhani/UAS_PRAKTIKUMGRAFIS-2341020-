// ============================================================
// organData.js — MODEL
// Data mentah organ pencernaan & pengaturan default simulasi.
// Tidak ada dependency ke three.js/DOM di sini (murni data),
// supaya gampang diubah/ditambah tanpa menyentuh logic lain.
// ============================================================

export const stages = [
  {
    id: "mulut",
    icon: "🍎",
    title: "Mulut (Oral Cavity)",
    text: "Makanan dikunyah oleh gigi menjadi potongan kecil lalu bercampur dengan air liur (saliva) yang mengandung enzim amilase untuk mulai memecah karbohidrat menjadi gula sederhana.",
    position: { x: 0.02, y: 3.45, z: 0.11 },
    particleColor: 0xfff176
  },
  {
    id: "kerongkongan",
    icon: "🥤",
    title: "Kerongkongan (Esofagus)",
    text: "Makanan didorong menuju lambung melalui gerakan otot berirama yang disebut gerak peristaltik, tanpa dipengaruhi gravitasi.",
    position: { x: -0.04, y: 3.00, z: 0.01 },
    particleColor: 0xffca7a
  },
  {
    id: "lambung",
    icon: "🫃",
    title: "Lambung",
    text: "Makanan dicerna lebih lanjut menggunakan asam lambung (HCl) dan enzim pepsin yang memecah protein, sekaligus membunuh sebagian bakteri yang terbawa makanan.",
    position: { x: 0.09, y: 2.65, z: 0.05 },
    particleColor: 0xff8a65
  },
  {
    id: "usus-halus",
    icon: "🌀",
    title: "Usus Halus",
    text: "Nutrisi hasil pencernaan (glukosa, asam amino, asam lemak) diserap melalui dinding usus yang dipenuhi jonjot usus (vili) menuju aliran darah.",
    position: { x: -0.05, y: 2.43, z: 0.05 },
    particleColor: 0x81c784
  },
  {
    id: "usus-besar",
    icon: "🟤",
    title: "Usus Besar",
    text: "Air dan sebagian mineral diserap kembali ke tubuh, sedangkan sisa makanan yang tidak tercerna dipadatkan menjadi feses untuk dikeluarkan.",
    position: { x: -0.15, y: 2.2, z: 0.05 },
    particleColor: 0x8d6e63
  }
];

export const defaultSettings = {
  rotationSpeed: 0.003,   // kecepatan rotasi tubuh saat mode "overview"
  bodyOpacity: 0.35,      // transparansi tubuh manusia
  showParticles: true,    // toggle particle system enzim/nutrisi
  autoPlay: false,        // mode jalan otomatis antar tahap
  autoPlayInterval: 5000  // ms per tahap saat autoplay
};
