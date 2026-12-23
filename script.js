/* =========================================================
   KONFIGURASI MUDAH DIEDIT (sesuaikan bila perlu)
   ========================================================= */
const CONFIG = {
  recipientName: 'Winda Zahra Mawadah',
  songTitle: 'Happy Birthday', // Ubah sesuai judul lagu assets/music.mp3
  letterMessage:
    'wish you all happiness in life and the best everything..\nHappy birthday!\n\n' +
    'Selamat ulang tahun ya, Winda. Semoga di usia yang baru ini langkahmu selalu dimudahkan, ' +
    'dikelilingi orang-orang yang tulus, dijauhkan dari segala hal yang bikin lelah, ' +
    'dan semua impian yang sedang kamu perjuangkan pelan-pelan bisa terwujud satu per satu.\n\n' +
    'Jangan lupa selalu tersenyum dan jaga kesehatan. Have a wonderful birthday!'
};

/* =========================================================
   REFERENSI ELEMEN DOM
   ========================================================= */
const openingOverlay = document.getElementById('openingOverlay');
const openGiftBtn = document.getElementById('openGiftBtn');
const stickerToast = document.getElementById('stickerToast');

const bgMusic = document.getElementById('bgMusic');
const vinylToggleBtn = document.getElementById('vinylToggleBtn');
const muteBtn = document.getElementById('muteBtn');
const trackTitleEl = document.getElementById('trackTitle');
const musicStatusEl = document.getElementById('musicStatus');
const progressFillEl = document.getElementById('progressFill');

const typewriterEl = document.getElementById('typewriterText');
const replayLetterBtn = document.getElementById('replayLetterBtn');

const blowBtn = document.getElementById('blowBtn');
const relightBtn = document.getElementById('relightBtn');
const cakeStatus = document.getElementById('cakeStatus');
const candles = Array.from(document.querySelectorAll('.candle'));

const wishForm = document.getElementById('wishForm');
const wishInput = document.getElementById('wishInput');
const downloadCardBtn = document.getElementById('downloadCardBtn');
const savedWishCard = document.getElementById('savedWishCard');
const savedWishText = document.getElementById('savedWishText');
const wishDateLabel = document.getElementById('wishDateLabel');

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const closeLightboxBtn = document.getElementById('closeLightboxBtn');

trackTitleEl.textContent = CONFIG.songTitle;

/* =========================================================
   PENANGANAN FALLBACK GAMBAR (jika file assets/ belum diisi)
   ========================================================= */
const posterImg = document.getElementById('posterImg');
const posterFallback = document.getElementById('posterFallback');

posterImg.addEventListener('error', () => {
  posterImg.hidden = true;
  posterFallback.hidden = false;
});

document.querySelectorAll('.polaroid').forEach((card) => {
  const img = card.querySelector('.polaroid-img');
  const fallback = card.querySelector('.img-fallback');

  img.addEventListener('error', () => {
    img.hidden = true;
    fallback.hidden = false;
    card.dataset.missing = 'true';
  });

  card.addEventListener('click', () => {
    if (card.dataset.missing === 'true') return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = card.dataset.caption || '';
    lightbox.hidden = false;
  });
});

closeLightboxBtn.addEventListener('click', () => {
  lightbox.hidden = true;
});

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) lightbox.hidden = true;
});

/* =========================================================
   TOAST NOTIFIKASI
   ========================================================= */
let toastTimer = null;
function showToast(message) {
  stickerToast.textContent = message;
  stickerToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    stickerToast.classList.remove('show');
  }, 3200);
}

/* =========================================================
   EFEK KONFETI CANVAS (100% offline, tanpa CDN)
   ========================================================= */
const confettiCanvas = document.getElementById('confettiCanvas');
const cCtx = confettiCanvas.getContext('2d');
let particles = [];
let confettiFrame = null;

function resizeConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeConfetti);
resizeConfetti();

function launchConfetti(count = 75) {
  const palette = ['#1e68b5', '#cfc1e8', '#e8a8b8', '#f4df7b', '#b33237', '#f7f0e6'];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * confettiCanvas.width,
      y: -15 - Math.random() * 140,
      w: 6 + Math.random() * 7,
      h: 4 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 3.6,
      vy: 2.2 + Math.random() * 3.4,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.22,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 1
    });
  }
  if (!confettiFrame) animateConfetti();
}

function animateConfetti() {
  cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  particles = particles.filter((p) => p.alpha > 0.02 && p.y < confettiCanvas.height + 24);

  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.035;
    p.angle += p.spin;
    if (p.y > confettiCanvas.height * 0.72) {
      p.alpha -= 0.018;
    }

    cCtx.save();
    cCtx.translate(p.x, p.y);
    cCtx.rotate(p.angle);
    cCtx.globalAlpha = Math.max(0, p.alpha);
    cCtx.fillStyle = p.color;
    cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    cCtx.restore();
  });

  if (particles.length > 0) {
    confettiFrame = requestAnimationFrame(animateConfetti);
  } else {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiFrame = null;
  }
}

/* =========================================================
   PEMUTAR MUSIK (MP3 langsung + Fallback Melodi Music Box)
   ========================================================= */
let mp3Failed = false;
let isPlaying = false;
let isMuted = false;

// State Web Audio Fallback
let audioCtx = null;
let melodyTimer = null;
let melodyIndex = 0;

// Melodi "Happy Birthday" (Frekuensi Hz, Durasi detik)
const BIRTHDAY_NOTES = [
  [392.0, 0.32], [392.0, 0.22], [440.0, 0.55], [392.0, 0.55], [523.25, 0.55], [493.88, 0.95],
  [392.0, 0.32], [392.0, 0.22], [440.0, 0.55], [392.0, 0.55], [587.33, 0.55], [523.25, 0.95],
  [392.0, 0.32], [392.0, 0.22], [783.99, 0.55], [659.25, 0.55], [523.25, 0.55], [493.88, 0.55], [440.0, 0.9],
  [698.46, 0.32], [698.46, 0.22], [659.25, 0.55], [523.25, 0.55], [587.33, 0.55], [523.25, 1.1]
];

bgMusic.addEventListener('error', () => {
  mp3Failed = true;
});

bgMusic.addEventListener('timeupdate', () => {
  if (!bgMusic.duration || mp3Failed) return;
  const pct = (bgMusic.currentTime / bgMusic.duration) * 100;
  progressFillEl.style.width = `${pct.toFixed(1)}%`;
});

function playNextFallbackNote() {
  if (!isPlaying) return;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const [freq, dur] = BIRTHDAY_NOTES[melodyIndex];
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;

  const now = audioCtx.currentTime;
  const vol = isMuted ? 0 : 0.14;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0001), now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.04);

  const pct = ((melodyIndex + 1) / BIRTHDAY_NOTES.length) * 100;
  progressFillEl.style.width = `${pct.toFixed(1)}%`;

  melodyIndex = (melodyIndex + 1) % BIRTHDAY_NOTES.length;
  melodyTimer = setTimeout(playNextFallbackNote, dur * 920);
}

function stopFallbackMelody() {
  clearTimeout(melodyTimer);
  melodyTimer = null;
}

async function startMusic() {
  isPlaying = true;
  vinylToggleBtn.classList.add('spinning');

  if (!mp3Failed) {
    try {
      bgMusic.muted = isMuted;
      bgMusic.volume = 0.72;
      await bgMusic.play();
      musicStatusEl.textContent = 'Memutar musik...';
      return;
    } catch (err) {
      // File MP3 tidak tersedia atau belum selesai dimuat -> beralih ke music box
      mp3Failed = true;
    }
  }

  musicStatusEl.textContent = 'Mode melodi (tambahkan music.mp3)';
  stopFallbackMelody();
  playNextFallbackNote();
}

function pauseMusic() {
  isPlaying = false;
  vinylToggleBtn.classList.remove('spinning');
  bgMusic.pause();
  stopFallbackMelody();
  musicStatusEl.textContent = 'Dijeda';
}

vinylToggleBtn.addEventListener('click', () => {
  if (isPlaying) {
    pauseMusic();
  } else {
    startMusic();
  }
});

muteBtn.addEventListener('click', () => {
  isMuted = !isMuted;
  bgMusic.muted = isMuted;
  muteBtn.textContent = isMuted ? '🔇' : '🔊';
});

/* =========================================================
   LAYAR PEMBUKA & TYPEWRITER
   ========================================================= */
let typeTimer = null;

function runTypewriter() {
  clearInterval(typeTimer);
  typewriterEl.textContent = '';
  typewriterEl.classList.remove('done');
  let i = 0;

  typeTimer = setInterval(() => {
    typewriterEl.textContent += CONFIG.letterMessage.charAt(i);
    i++;
    if (i >= CONFIG.letterMessage.length) {
      clearInterval(typeTimer);
      typewriterEl.classList.add('done');
    }
  }, 34);
}

openGiftBtn.addEventListener('click', () => {
  openingOverlay.classList.add('hidden');
  startMusic();
  launchConfetti(90);
  runTypewriter();
});

replayLetterBtn.addEventListener('click', runTypewriter);

/* =========================================================
   STIKER INTERAKTIF
   ========================================================= */
document.querySelectorAll('.sticker').forEach((btn) => {
  btn.addEventListener('click', () => {
    showToast(btn.dataset.msg);
    launchConfetti(28);
  });
});

/* =========================================================
   KUE & TIUP LILIN INTERAKTIF
   ========================================================= */
function updateCakeState() {
  const allOut = candles.every((c) => c.classList.contains('out'));
  if (allOut) {
    cakeStatus.textContent = 'Yeay! Semoga semua harapanmu tahun ini terkabul ya, Winda! 🎉';
    blowBtn.hidden = true;
    relightBtn.hidden = false;
    launchConfetti(110);
  }
}

candles.forEach((candle) => {
  candle.addEventListener('click', () => {
    if (!candle.classList.contains('out')) {
      candle.classList.add('out');
      updateCakeState();
    }
  });
});

blowBtn.addEventListener('click', () => {
  candles.forEach((c, idx) => {
    setTimeout(() => {
      c.classList.add('out');
      if (idx === candles.length - 1) updateCakeState();
    }, idx * 140);
  });
});

relightBtn.addEventListener('click', () => {
  candles.forEach((c) => c.classList.remove('out'));
  cakeStatus.textContent = 'Pejamkan mata sebentar, buat satu harapan, lalu tiup lilinnya.';
  blowBtn.hidden = false;
  relightBtn.hidden = true;
});

/* =========================================================
   KOTAK HARAPAN + SIMPAN LOCALSTORAGE + UNDUH KARTU PNG
   ========================================================= */
const STORAGE_KEY = 'winda_birthday_wish_v1';

function displaySavedWish(data) {
  if (!data || !data.text) return;
  savedWishText.textContent = `"${data.text}"`;
  wishDateLabel.textContent = data.date;
  savedWishCard.hidden = false;
  downloadCardBtn.disabled = false;
}

try {
  const existing = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (existing) displaySavedWish(existing);
} catch {
  // abaikan jika localStorage diblokir
}

wishForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = wishInput.value.trim();
  if (!text) return;

  const today = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const payload = { text, date: today };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // abaikan jika tidak bisa simpan lokal
  }

  displaySavedWish(payload);
  showToast('Harapan berhasil disimpan! Kamu bisa unduh kartunya sekarang ✨');
  launchConfetti(45);
});

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';

  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  return lines;
}

downloadCardBtn.addEventListener('click', () => {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    // abaikan
  }
  const wishStr = saved?.text || wishInput.value.trim();
  if (!wishStr) return;

  const dateStr = saved?.date || new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  // Latar belakang gelap hangat
  ctx.fillStyle = '#1b1715';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Dekorasi pita sudut
  ctx.fillStyle = '#1e68b5';
  drawRoundedRect(ctx, 76, 86, 928, 1178, 22);
  ctx.fill();

  // Kartu krem utama
  ctx.fillStyle = '#f7f0e6';
  drawRoundedRect(ctx, 94, 104, 892, 1142, 18);
  ctx.fill();

  // Label biru atas
  ctx.fillStyle = '#1e68b5';
  drawRoundedRect(ctx, 360, 178, 360, 60, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('BIRTHDAY WISH CARD', 540, 218);

  // Judul & nama
  ctx.fillStyle = '#241d1a';
  ctx.font = 'italic bold 76px Georgia, serif';
  ctx.fillText('Happy Birthday', 540, 340);

  ctx.fillStyle = '#b33237';
  ctx.font = 'bold 34px monospace';
  ctx.fillText(CONFIG.recipientName.toUpperCase(), 540, 402);

  // Garis pemisah tipis
  ctx.strokeStyle = '#d3c2ae';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(200, 456);
  ctx.lineTo(880, 456);
  ctx.stroke();

  // Isi harapan (auto wrap)
  ctx.fillStyle = '#241d1a';
  ctx.font = '40px Georgia, serif';
  const lines = wrapText(ctx, `"${wishStr}"`, 740);
  const startY = 590 - Math.min(lines.length, 6) * 20;
  lines.forEach((line, index) => {
    ctx.fillText(line, 540, startY + index * 64);
  });

  // Footer kartu
  ctx.fillStyle = '#1e68b5';
  ctx.font = 'bold 28px monospace';
  ctx.fillText(dateStr, 540, 1120);

  ctx.fillStyle = '#75665d';
  ctx.font = '24px monospace';
  ctx.fillText('✦ Wish you all happiness in life ✦', 540, 1170);

  const link = document.createElement('a');
  link.download = 'harapan-ultah-winda.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
});