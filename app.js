/* ===== APP.JS ===== */

// ─── DATE IN LETTER ───────────────────────────────────────────────────────────
const months = [
  'janvier','février','mars','avril','mai','juin',
  'juillet','août','septembre','octobre','novembre','décembre'
];
const now = new Date();
document.getElementById('letter-date').textContent =
  `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

// ─── SHARED AUDIO CONTEXT ─────────────────────────────────────────────────────
let _audioCtx = null;
function getAudio() {
  if (!_audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    _audioCtx = new AC();
  }
  if (_audioCtx.state === 'suspended') _audioCtx.resume();
  return _audioCtx;
}

// ─── PARTICLES ────────────────────────────────────────────────────────────────
function createParticles() {
  const container = document.getElementById('particles');
  const colors = ['#ff6eb4','#ffd700','#c678dd','#ffb3d1','#fff','#ff2d78'];
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');
    const size = Math.random() * 6 + 2;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration: ${Math.random() * 12 + 8}s;
      animation-delay: ${Math.random() * 8}s;
    `;
    container.appendChild(p);
  }
}
createParticles();

// ─── BALLOONS ─────────────────────────────────────────────────────────────────
function createBalloons() {
  const container = document.getElementById('balloons');
  const emojis = ['🎈','🎈','🎉','🎊','🎈','🎈','🥳','🎈'];
  const lefts  = [5, 14, 26, 38, 51, 63, 76, 88];
  emojis.forEach((emoji, i) => {
    const b = document.createElement('span');
    b.classList.add('balloon');
    const dur   = Math.random() * 5 + 7;
    const delay = Math.random() * 6;
    b.style.cssText = `left:${lefts[i]}%;animation-duration:${dur}s;animation-delay:${delay}s;`;
    b.textContent = emoji;
    container.appendChild(b);
  });
}
createBalloons();

// ─── SHOOTING STARS ───────────────────────────────────────────────────────────
function createShootingStars() {
  const container = document.getElementById('shooting-stars');
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('div');
    s.classList.add('shooting-star');
    s.style.cssText = `
      top: ${Math.random() * 70}%;
      left: ${Math.random() * 55}%;
      animation-duration: ${Math.random() * 4 + 3}s;
      animation-delay: ${Math.random() * 14}s;
      width: ${Math.random() * 80 + 60}px;
    `;
    container.appendChild(s);
  }
}
createShootingStars();

// ─── FLOATING HEARTS ──────────────────────────────────────────────────────────
function createHearts() {
  const container = document.getElementById('floating-hearts');
  const emojis = ['💕','💖','💗','💓','💞','✨','🌟','💫','🎀'];
  for (let i = 0; i < 25; i++) {
    const h = document.createElement('span');
    h.classList.add('heart');
    h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    h.style.cssText = `
      --left: ${Math.random() * 100}%;
      --size: ${Math.random() * 1.5 + 0.8}rem;
      --dur: ${Math.random() * 6 + 5}s;
      --delay: ${Math.random() * 8}s;
    `;
    container.appendChild(h);
  }
}
createHearts();

// ─── ENVELOPE SOUNDS ──────────────────────────────────────────────────────────
function playEnvelopeSound() {
  const ac = getAudio();
  if (!ac) return;
  // Paper rustle
  const bufSize = ac.sampleRate * 0.5;
  const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++)
    d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.25));
  const noise = ac.createBufferSource();
  noise.buffer = buf;
  const filt = ac.createBiquadFilter();
  filt.type = 'bandpass'; filt.frequency.value = 2800; filt.Q.value = 1.0;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.5, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.6);
  noise.connect(filt); filt.connect(g); g.connect(ac.destination);
  noise.start(); noise.stop(ac.currentTime + 0.65);
  // Magic rising arpeggio
  [523.3, 659.3, 784, 1046.5, 1318.5].forEach((freq, i) => {
    const osc = ac.createOscillator();
    const gn  = ac.createGain();
    osc.connect(gn); gn.connect(ac.destination);
    osc.type = 'sine'; osc.frequency.value = freq;
    const t = ac.currentTime + 0.4 + i * 0.1;
    gn.gain.setValueAtTime(0.2, t);
    gn.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    osc.start(t); osc.stop(t + 0.65);
  });
  // Warm love chord
  [261.6, 329.6, 392, 523.3].forEach(freq => {
    const osc = ac.createOscillator();
    const gn  = ac.createGain();
    osc.connect(gn); gn.connect(ac.destination);
    osc.type = 'triangle'; osc.frequency.value = freq;
    const t = ac.currentTime + 0.9;
    gn.gain.setValueAtTime(0.07, t);
    gn.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
    osc.start(t); osc.stop(t + 2.3);
  });
}

// ─── ENVELOPE OPEN ────────────────────────────────────────────────────────────
let envelopeOpen = false;
function openEnvelope() {
  if (envelopeOpen) return;
  envelopeOpen = true;
  playEnvelopeSound();
  const env   = document.getElementById('envelope');
  const paper = document.getElementById('letter-paper');
  env.classList.add('open');
  env.style.cursor = 'default';
  setTimeout(() => {
    paper.style.display = 'block';
    paper.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 700);
}

// ─── CONFETTI + FIREWORKS ENGINE ──────────────────────────────────────────────
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
canvas.width  = window.innerWidth;
canvas.height = window.innerHeight;
window.addEventListener('resize', () => {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
});

const COLORS = ['#ff6eb4','#ffd700','#c678dd','#ff2d78','#fff','#00cfff','#ff9f00','#7fff00'];
let confettis = [];
let fireworks = [];
let animating = false;

class Confetti {
  constructor(burst = false) {
    this.x  = burst ? canvas.width / 2 + (Math.random() - 0.5) * 400 : Math.random() * canvas.width;
    this.y  = burst ? canvas.height / 2 + (Math.random() - 0.5) * 200 : -20;
    this.vx = (Math.random() - 0.5) * (burst ? 14 : 4);
    this.vy = burst ? (Math.random() - 0.5) * 14 : Math.random() * 4 + 2;
    this.color        = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.size         = Math.random() * 10 + 5;
    this.rotation     = Math.random() * Math.PI * 2;
    this.rotationSpeed= (Math.random() - 0.5) * 0.15;
    this.alpha        = 1;
    this.shape        = Math.random() > 0.5 ? 'rect' : 'circle';
    this.gravity      = burst ? 0.4 : 0.12;
  }
  update() {
    this.x  += this.vx;
    this.vy += this.gravity;
    this.y  += this.vy;
    this.rotation += this.rotationSpeed;
    this.vx *= 0.99;
    if (this.y > canvas.height) this.alpha -= 0.05;
  }
  draw() {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.fillStyle = this.color;
    if (this.shape === 'rect') {
      ctx.fillRect(-this.size / 2, -this.size / 4, this.size, this.size / 2);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

class Firework {
  constructor() {
    this.x     = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
    this.y     = Math.random() * canvas.height * 0.45 + canvas.height * 0.03;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.color2= COLORS[Math.floor(Math.random() * COLORS.length)];
    this.done  = false;
    const count = Math.floor(Math.random() * 55 + 75);
    this.particles = Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 / count) * i + Math.random() * 0.3;
      const speed = Math.random() * 8 + 2;
      return {
        x: this.x, y: this.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        size: Math.random() * 4 + 2,
        color: Math.random() > 0.5 ? this.color : this.color2,
        trail: [],
      };
    });
  }
  update() {
    this.particles.forEach(p => {
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 6) p.trail.shift();
      p.x += p.vx; p.y += p.vy;
      p.vy += 0.11; p.vx *= 0.97; p.vy *= 0.97;
      p.alpha -= 0.015;
    });
    this.particles = this.particles.filter(p => p.alpha > 0);
    if (this.particles.length === 0) this.done = true;
  }
  draw() {
    this.particles.forEach(p => {
      p.trail.forEach((t, i) => {
        ctx.save();
        ctx.globalAlpha = (i / p.trail.length) * p.alpha * 0.35;
        ctx.fillStyle   = p.color;
        ctx.beginPath();
        ctx.arc(t.x, t.y, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      ctx.save();
      ctx.globalAlpha  = Math.max(0, p.alpha);
      ctx.fillStyle    = p.color;
      ctx.shadowBlur   = 10;
      ctx.shadowColor  = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }
}

function animateConfetti() {
  if (!animating && confettis.length === 0 && fireworks.length === 0) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  confettis = confettis.filter(c => c.alpha > 0);
  confettis.forEach(c => { c.update(); c.draw(); });
  fireworks = fireworks.filter(f => !f.done);
  fireworks.forEach(f => { f.update(); f.draw(); });
  requestAnimationFrame(animateConfetti);
}

function launchRain() {
  animating = true;
  let count = 0;
  const interval = setInterval(() => {
    for (let i = 0; i < 5; i++) confettis.push(new Confetti(false));
    count++;
    if (count > 80) { clearInterval(interval); animating = false; }
  }, 40);
  animateConfetti();
}

function launchBurst() {
  for (let i = 0; i < 250; i++) confettis.push(new Confetti(true));
  if (!animating) { animating = true; animateConfetti(); }
}

// ─── FIREWORK POPS ────────────────────────────────────────────────────────────
function playFireworkPop() {
  const ac = getAudio();
  if (!ac) return;
  const bufSize = ac.sampleRate * 0.2;
  const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
  const d   = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++)
    d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.07));
  const noise = ac.createBufferSource();
  noise.buffer = buf;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.5, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.3);
  noise.connect(g); g.connect(ac.destination);
  noise.start(); noise.stop(ac.currentTime + 0.35);
  // Sparkle tinkles
  for (let i = 0; i < 7; i++) {
    const freq = 800 + Math.random() * 1600;
    const osc  = ac.createOscillator();
    const gn   = ac.createGain();
    osc.connect(gn); gn.connect(ac.destination);
    osc.type = 'sine'; osc.frequency.value = freq;
    const t = ac.currentTime + Math.random() * 0.15;
    gn.gain.setValueAtTime(0.1, t);
    gn.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    osc.start(t); osc.stop(t + 0.4);
  }
}

function launchFireworks() {
  let wave = 0;
  const interval = setInterval(() => {
    const n = wave < 3 ? 3 : 2;
    for (let i = 0; i < n; i++) fireworks.push(new Firework());
    playFireworkPop();
    wave++;
    if (wave >= 14) clearInterval(interval);
  }, 320);
  if (!animating) { animating = true; animateConfetti(); }
}

// ─── JOYFUL SOUNDS ────────────────────────────────────────────────────────────
function playCelebrationSound() {
  const ac = getAudio();
  if (!ac) return;

  function note(freq, start, dur, type = 'sine', vol = 0.3) {
    const osc = ac.createOscillator();
    const g   = ac.createGain();
    osc.connect(g); g.connect(ac.destination);
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(0, ac.currentTime + start);
    g.gain.linearRampToValueAtTime(vol, ac.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + dur);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + dur + 0.05);
  }

  function kick(start) {
    const osc = ac.createOscillator();
    const g   = ac.createGain();
    osc.connect(g); g.connect(ac.destination);
    osc.frequency.setValueAtTime(160, ac.currentTime + start);
    osc.frequency.exponentialRampToValueAtTime(40, ac.currentTime + start + 0.15);
    g.gain.setValueAtTime(0.7, ac.currentTime + start);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + 0.25);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + 0.3);
  }

  function snare(start) {
    const buf = ac.createBuffer(1, ac.sampleRate * 0.15, ac.sampleRate);
    const d   = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource();
    src.buffer = buf;
    const f = ac.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 2000; f.Q.value = 0.7;
    const g = ac.createGain();
    src.connect(f); f.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0.35, ac.currentTime + start);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + 0.15);
    src.start(ac.currentTime + start);
    src.stop(ac.currentTime + start + 0.2);
  }

  function hihat(start) {
    const buf = ac.createBuffer(1, ac.sampleRate * 0.04, ac.sampleRate);
    const d   = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource();
    src.buffer = buf;
    const f = ac.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = 9000;
    const g = ac.createGain();
    src.connect(f); f.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0.12, ac.currentTime + start);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + 0.04);
    src.start(ac.currentTime + start);
    src.stop(ac.currentTime + start + 0.05);
  }

  function horn(start) {
    const osc = ac.createOscillator();
    const g   = ac.createGain();
    osc.connect(g); g.connect(ac.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(440, ac.currentTime + start);
    osc.frequency.linearRampToValueAtTime(880, ac.currentTime + start + 0.18);
    g.gain.setValueAtTime(0, ac.currentTime + start);
    g.gain.linearRampToValueAtTime(0.2, ac.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + 0.4);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + 0.45);
  }

  function bell(freq, start) {
    const osc = ac.createOscillator();
    const g   = ac.createGain();
    osc.connect(g); g.connect(ac.destination);
    osc.type = 'sine'; osc.frequency.value = freq;
    g.gain.setValueAtTime(0.22, ac.currentTime + start);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + 1.8);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + 2.0);
  }

  // ── Intro: 3 party horns
  horn(0); horn(0.38); horn(0.72);

  // ── Opening bell cascade
  [1046.5, 1318.5, 1568, 2093, 2637].forEach((f, i) => bell(f, i * 0.09));

  // ── Drum beat at 140 bpm (20 beats)
  const B = 60 / 140;
  for (let i = 0; i < 20; i++) {
    const t = 0.4 + i * B;
    kick(t);
    if (i % 2 === 1) snare(t);
    hihat(t);
    if (i % 2 === 0) hihat(t + B * 0.5);
  }

  // ── Happy Birthday melody
  const M = [
    [523.3,0.40,0.18],[523.3,0.58,0.10],[587.3,0.70,0.30],[523.3,1.05,0.30],
    [698.5,1.38,0.30],[659.3,1.75,0.55],[523.3,2.40,0.18],[523.3,2.60,0.10],
    [587.3,2.75,0.30],[523.3,3.08,0.30],[784.0,3.42,0.30],[698.5,3.78,0.55],
    [523.3,4.40,0.18],[523.3,4.60,0.10],[1046.5,4.75,0.30],[880.0,5.08,0.30],
    [698.5,5.42,0.18],[659.3,5.62,0.18],[587.3,5.85,0.18],[932.3,6.10,0.18],
    [932.3,6.32,0.10],[880.0,6.46,0.30],[698.5,6.82,0.30],[784.0,7.18,0.28],
    [698.5,7.50,0.90],
  ];
  M.forEach(([f,s,d]) => note(f, s, d, 'sine', 0.38));

  // ── Harmony layer
  const H = [
    [392,0.40,0.5],[349.2,1.05,0.5],[349.2,1.75,0.55],[392,2.40,0.5],
    [392,3.08,0.5],[349.2,3.78,0.55],[523.3,4.75,0.5],[523.3,5.42,0.5],
    [523.3,6.10,0.5],[523.3,6.82,0.5],[392,7.18,0.28],[349.2,7.50,0.90],
  ];
  H.forEach(([f,s,d]) => note(f, s, d, 'triangle', 0.15));

  // ── Bell chimes on strong beats
  [1046.5, 1318.5, 1568, 2093, 1568, 1318.5, 1046.5].forEach((f, i) =>
    bell(f, 0.4 + i * B * 2)
  );
}

// ─── CELEBRATE BUTTON ─────────────────────────────────────────────────────────
function screenFlash() {
  const el = document.createElement('div');
  el.style.cssText = `
    position:fixed;inset:0;z-index:9997;pointer-events:none;
    background:radial-gradient(ellipse at center, rgba(255,215,0,0.45) 0%, rgba(255,110,180,0.2) 50%, transparent 80%);
    animation:flashOut 1.2s ease forwards;
  `;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

function launchCelebration() {
  playCelebrationSound();
  launchBurst();
  screenFlash();
  setTimeout(launchRain, 300);
  setTimeout(launchFireworks, 600);
  document.body.style.animation = 'none';
  const btn = document.getElementById('celebrate-btn');
  btn.textContent = '🎊 La fête est lancée ! 🎊';
  btn.style.background = 'linear-gradient(135deg, #ff2d78, #ff9f00, #ff2d78)';
  createEmojiShower();
  // 2nd wave
  setTimeout(() => { launchBurst(); screenFlash(); createEmojiShower(); }, 3500);
  // 3rd wave
  setTimeout(() => { launchFireworks(); createEmojiShower(); }, 6500);
}

// ─── EMOJI SHOWER ─────────────────────────────────────────────────────────────
function createEmojiShower() {
  const emojis = ['🎉','🎊','🥳','🎈','💥','⭐','🌟','💫','✨','❤️','🎂','🎁'];
  for (let i = 0; i < 40; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.cssText = `
        position: fixed;
        font-size: ${Math.random() * 2 + 1}rem;
        left: ${Math.random() * 100}vw;
        top: ${Math.random() * 50 + 20}vh;
        z-index: 9998;
        pointer-events: none;
        animation: emojiPop 1.5s ease forwards;
      `;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1600);
    }, i * 70);
  }
}

// inject keyframes
const dynStyle = document.createElement('style');
dynStyle.textContent = `
  @keyframes emojiPop {
    0%   { opacity: 0; transform: scale(0) rotate(-20deg); }
    40%  { opacity: 1; transform: scale(1.5) rotate(10deg); }
    70%  { opacity: 1; transform: scale(1) rotate(-5deg); }
    100% { opacity: 0; transform: scale(0.5) translateY(-60px); }
  }
  @keyframes flashOut {
    0%   { opacity: 1; }
    100% { opacity: 0; }
  }
`;
document.head.appendChild(dynStyle);

// ─── SCROLL REVEAL ────────────────────────────────────────────────────────────
function addRevealClass() {
  document.querySelectorAll('.photo-section > *, .letter-section > *, .wish-content > *')
    .forEach(el => el.classList.add('reveal'));
}
addRevealClass();

const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('visible');
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ─── INITIAL CONFETTI RAIN ────────────────────────────────────────────────────
setTimeout(launchRain, 800);
