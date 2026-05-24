/* ============================================================
   PETAL TALES — Shared Navigation & Footer Component
   ============================================================ */

const PetalComponents = {

  /* 
   * Call this on each page with:
   *   PetalComponents.init({ root: '../', active: 'shop' });
   * 
   * root: relative path to site root from current page
   * active: 'shop' | 'contact' | 'cart' | '' 
   */
  init({ root = './', active = '' } = {}) {
    document.addEventListener('DOMContentLoaded', () => {
      this.injectNav(root, active);
      this.injectFooter(root);
      this.initScrollBehavior();
      this.initScrollFadeIn();
      this.initMobileNav();
    });
  },

  injectNav(root, active) {
    const cartCount = CartManager.getCount();
    const lang = PetalLang.getCurrentLang();

    const navEl = document.createElement('nav');
    navEl.className = 'main-nav';
    navEl.id = 'main-nav';
    navEl.innerHTML = `
      <div class="nav-container">
        <a href="${root}index.html" class="nav-logo" aria-label="Petal Tales Home">
          <img src="${root}assets/images/logo.jpg" alt="Petal Tales">
        </a>
        <div class="nav-links" id="nav-links">
          <a href="${root}shop/index.html" class="nav-link ${active === 'shop' ? 'active' : ''}" data-en="Shop" data-ar="المتجر">Shop</a>
          <a href="${root}contact/index.html" class="nav-link ${active === 'contact' ? 'active' : ''}" data-en="Contact" data-ar="اتصل بنا">Contact</a>
          <a href="${root}cart/index.html" class="nav-cart ${active === 'cart' ? 'active' : ''}" aria-label="Cart">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            <span class="cart-badge">${cartCount > 0 ? cartCount : ''}</span>
          </a>
          <button class="lang-btn" onclick="PetalLang.toggle()" aria-label="Switch language">
            ${lang === 'ar' ? 'English' : 'عربي'}
          </button>
        </div>
        <button class="nav-toggle" id="nav-toggle" aria-label="Menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    `;
    document.body.insertBefore(navEl, document.body.firstChild);
    PetalLang.applyTranslations(lang);
  },

  injectFooter(root) {
    const lang = PetalLang.getCurrentLang();
    const footer = document.createElement('footer');
    footer.className = 'site-footer';
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <div class="footer-logo">
              <a href="${root}index.html">
                <img src="${root}assets/images/logo.jpg" alt="Petal Tales">
              </a>
            </div>
            <p class="footer-tagline" data-en='"Drawn with love... just for you"' data-ar='"مرسومة بحب... خصيصاً لك"'>
              "Drawn with love... just for you"
            </p>
            <div class="footer-socials">
              <a href="#" class="social-icon" aria-label="Instagram">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
              </a>
              <a href="https://wa.me/${typeof WHATSAPP_NUMBER !== 'undefined' ? WHATSAPP_NUMBER : '20XXXXXXXXXX'}" class="social-icon" aria-label="WhatsApp">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              </a>
              <a href="#" class="social-icon" aria-label="TikTok">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.79 1.52V6.76a4.85 4.85 0 01-1.02-.07z"/></svg>
              </a>
            </div>
          </div>

          <div class="footer-col">
            <h4 class="footer-heading" data-en="Shop" data-ar="المتجر">Shop</h4>
            <ul class="footer-links">
              <li><a href="${root}shop/index.html#bouquets" data-en="Bouquets" data-ar="باقات">Bouquets</a></li>
              <li><a href="${root}shop/index.html#special" data-en="Special Bouquets" data-ar="باقات مميزة">Special Bouquets</a></li>
              <li><a href="${root}shop/index.html#gifts" data-en="Gift Sets" data-ar="مجموعات الهدايا">Gift Sets</a></li>
              <li><a href="${root}shop/index.html#dried" data-en="Dried Flowers" data-ar="زهور مجففة">Dried Flowers</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h4 class="footer-heading" data-en="Quick Links" data-ar="روابط سريعة">Quick Links</h4>
            <ul class="footer-links">
              <li><a href="${root}shop/index.html" data-en="Shop" data-ar="المتجر">Shop</a></li>
              <li><a href="${root}contact/index.html" data-en="Contact" data-ar="اتصل بنا">Contact</a></li>
              <li><a href="${root}cart/index.html" data-en="Cart" data-ar="السلة">Cart</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h4 class="footer-heading" data-en="Legal" data-ar="القانونية">Legal</h4>
            <ul class="footer-links">
              <li><a href="${root}legal/tos/index.html" data-en="Terms of Service" data-ar="شروط الخدمة">Terms of Service</a></li>
              <li><a href="${root}legal/privacy/index.html" data-en="Privacy Policy" data-ar="سياسة الخصوصية">Privacy Policy</a></li>
              <li><a href="${root}legal/shipping/index.html" data-en="Shipping & Delivery" data-ar="الشحن والتوصيل">Shipping & Delivery</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <p class="footer-copy" data-en="© 2025 Petal Tales. All rights reserved." data-ar="© 2025 Petal Tales. جميع الحقوق محفوظة.">
            © 2025 Petal Tales. All rights reserved.
          </p>
          <div class="footer-legal">
            <a href="${root}legal/privacy/index.html" data-en="Privacy" data-ar="الخصوصية">Privacy</a>
            <a href="${root}legal/tos/index.html" data-en="Terms" data-ar="الشروط">Terms</a>
            <a href="${root}legal/shipping/index.html" data-en="Shipping" data-ar="الشحن">Shipping</a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(footer);
    PetalLang.applyTranslations(lang);
  },

  initScrollBehavior() {
    const nav = document.getElementById('main-nav');
    if (!nav) return;
    let lastY = 0;
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y > 60) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
      lastY = y;
    }, { passive: true });
  },

  initScrollFadeIn() {
    const els = document.querySelectorAll('.fade-in');
    if (!els.length) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(el => observer.observe(el));
  },

  initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const links = document.getElementById('nav-links');
    if (!toggle || !links) return;
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('mobile-open');
      toggle.classList.toggle('open', open);
    });
    // Close on link click
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        links.classList.remove('mobile-open');
        toggle.classList.remove('open');
      });
    });
  },
};

window.PetalComponents = PetalComponents;
