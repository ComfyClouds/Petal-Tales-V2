/* ============================================================
   PETAL TALES — Entrance Page Script
   ============================================================ */

const LANG_KEY = 'petaltales_lang';
let bloomed = false;

/* ── Language toggle ──────────────────────────────────────── */
function toggleEntranceLang() {
  const current = localStorage.getItem(LANG_KEY) || 'en';
  const next    = current === 'en' ? 'ar' : 'en';
  localStorage.setItem(LANG_KEY, next);
  applyEntranceLang(next);
}

function applyEntranceLang(lang) {
  const html = document.documentElement;
  html.lang = lang;
  html.dir  = lang === 'ar' ? 'rtl' : 'ltr';

  const langBtn   = document.getElementById('entrance-lang-btn');
  const subText   = document.getElementById('entrance-sub');
  const btnTextEn = document.querySelector('.btn-text-en');
  const btnTextAr = document.querySelector('.btn-text-ar');

  if (langBtn) langBtn.textContent = lang === 'ar' ? 'English' : 'عربي';

  if (subText) {
    subText.textContent = lang === 'ar'
      ? 'انقر على الزهرة أو اضغط الزر للدخول'
      : 'Click the tulip or press the button to enter';
    subText.style.fontFamily = lang === 'ar'
      ? "'Noto Naskh Arabic', serif"
      : "'Cormorant Garamond', serif";
  }
  if (btnTextEn && btnTextAr) {
    btnTextEn.style.display = lang === 'ar' ? 'none' : 'inline';
    btnTextAr.style.display = lang === 'ar' ? 'inline' : 'none';
  }
}

/* ── Bloom & Navigate ─────────────────────────────────────── */
function enterSite() {
  if (bloomed) return;
  bloomed = true;
  bloomTulip();
}

function bloomTulip() {
  const wrapper = document.getElementById('tulip-wrapper');
  const overlay = document.getElementById('bloom-overlay');
  const burst   = document.getElementById('bloom-burst');

  if (!wrapper) return;

  /* 1. Bloom the petals */
  wrapper.classList.add('blooming');

  /* 2. Petal burst after 0.7s */
  setTimeout(() => {
    if (burst) burst.classList.add('bursting');
  }, 700);

  /* 3. Full screen overlay expands after 1.1s */
  setTimeout(() => {
    if (overlay) overlay.classList.add('expanding');
  }, 1100);

  /* 4. Navigate to shop after 2s */
  setTimeout(() => {
    window.location.href = './shop/index.html';
  }, 2050);
}

/* ── Tulip click ──────────────────────────────────────────── */
function initTulipClick() {
  const wrapper = document.getElementById('tulip-wrapper');
  if (!wrapper) return;

  wrapper.addEventListener('click', () => enterSite());

  /* Keyboard accessibility */
  wrapper.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      enterSite();
    }
  });

  /* Hover sparkle effect */
  wrapper.addEventListener('mousemove', (e) => {
    if (bloomed) return;
    const rect = wrapper.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spawnSparkle(x + rect.left, y + rect.top);
  });
}

/* ── Sparkle on hover ─────────────────────────────────────── */
let lastSparkle = 0;
function spawnSparkle(x, y) {
  const now = Date.now();
  if (now - lastSparkle < 120) return;
  lastSparkle = now;

  const chars  = ['✿', '❀', '✾', '·', '˚', '✦'];
  const el = document.createElement('div');
  el.textContent = chars[Math.floor(Math.random() * chars.length)];
  el.style.cssText = `
    position: fixed;
    left: ${x}px;
    top: ${y}px;
    font-size: ${10 + Math.random() * 10}px;
    color: #DB96A1;
    pointer-events: none;
    z-index: 100;
    opacity: 1;
    transform: translate(-50%, -50%);
    animation: sparkleFloat 0.9s ease forwards;
    user-select: none;
  `;
  document.body.appendChild(el);

  /* Inject keyframe if not already */
  if (!document.getElementById('sparkle-style')) {
    const s = document.createElement('style');
    s.id = 'sparkle-style';
    s.textContent = `
      @keyframes sparkleFloat {
        0%   { opacity: 1; transform: translate(-50%,-50%) scale(1) rotate(0deg); }
        100% { opacity: 0; transform: translate(calc(-50% + ${(Math.random()-0.5)*60}px), calc(-50% - 50px)) scale(0.3) rotate(180deg); }
      }
    `;
    document.head.appendChild(s);
  }

  setTimeout(() => el.remove(), 900);
}

/* ── Init ─────────────────────────────────────────────────── */
(function init() {
  /* Apply saved language immediately */
  const savedLang = localStorage.getItem(LANG_KEY) || 'en';
  applyEntranceLang(savedLang);

  /* Init tulip interaction after DOM ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTulipClick);
  } else {
    initTulipClick();
  }
})();
