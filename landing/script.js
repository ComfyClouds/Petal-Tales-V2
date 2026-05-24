/* ============================================================
   PETAL TALES — Landing Page Script
   ============================================================ */

PetalComponents.init({ root: '../', active: '' });

document.addEventListener('DOMContentLoaded', async () => {
  initFadeIns();
  await loadFeatured();
  PetalLang.applyTranslations(PetalLang.getCurrentLang());
});

/* ── Fade-in observer ─────────────────────────────────────── */
function initFadeIns() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

  /* Hero items trigger immediately (above fold) */
  setTimeout(() => {
    document.querySelectorAll('.hero .fade-in, .hero-visual.fade-in').forEach(el => {
      el.classList.add('visible');
    });
  }, 120);
}

/* ── Load featured products ───────────────────────────────── */
async function loadFeatured() {
  const grid = document.getElementById('featured-grid');
  if (!grid) return;

  /* Skeleton placeholders */
  grid.innerHTML = Array.from({ length: 3 }, () => `
    <div class="card-skeleton">
      <div class="skeleton-img"></div>
      <div class="skeleton-body">
        <div class="skeleton-line short"></div>
        <div class="skeleton-line medium"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line short"></div>
      </div>
    </div>
  `).join('');

  const products = await PetalData.getFeatured(3);
  const lang     = PetalLang.getCurrentLang();

  grid.innerHTML = products.map((p, i) => {
    const name        = lang === 'ar' ? p.nameAr : p.nameEn;
    const desc        = lang === 'ar' ? p.descAr : p.descEn;
    const effPrice    = PetalData.effectivePrice(p);
    const img         = p.images?.[0] || 'https://images.unsplash.com/photo-1490750967868-88df5691cc78?w=600';
    const addLabel    = lang === 'ar' ? 'أضف للسلة' : 'Add to Cart';
    const viewLabel   = lang === 'ar' ? 'عرض' : 'View';

    let badgeHTML = '';
    if (p.badge && BADGE_LABELS[p.badge]) {
      const b = BADGE_LABELS[p.badge];
      badgeHTML = `<span class="card-badge" style="background:${b.color};color:${b.text}">${lang === 'ar' ? b.ar : b.en}</span>`;
    }

    return `
      <article class="product-card" data-product-id="${p.id}" style="opacity:0;transform:translateY(24px)">
        <div class="card-img-wrap">
          <img class="card-img" src="${img}" alt="${name}" loading="${i === 0 ? 'eager' : 'lazy'}">
          ${badgeHTML}
          <div class="card-quick-add" role="button">
            🛒 ${lang === 'ar' ? 'أضف للسلة ←' : '→ Add to Cart'}
          </div>
        </div>
        <div class="card-body">
          <p class="card-desc">${desc}</p>
          <div class="card-footer">
            <div class="card-price">
              <span class="price-current">${PetalData.formatPrice(effPrice)}</span>
              ${p.salePrice ? `<span class="price-original">${PetalData.formatPrice(p.price)}</span>` : ''}
            </div>
            <button class="card-btn" aria-label="${addLabel}">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 01-8 0"/>
              </svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  /* Animate cards in */
  grid.querySelectorAll('.product-card').forEach((card, i) => {
    setTimeout(() => {
      card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      card.style.opacity    = '1';
      card.style.transform  = 'translateY(0)';
    }, i * 100);
  });

  /* Card click → product page */
  grid.querySelectorAll('[data-product-id]').forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', (e) => {
      if (e.target.closest('.card-btn')) return;
      const id = card.dataset.productId;
      window.location.href = `./product/index.html?id=${id}`;
    });
  });

  /* Quick add cart */
  grid.querySelectorAll('.card-btn, .card-quick-add').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id      = btn.closest('[data-product-id]').dataset.productId;
      const product = products.find(p => p.id === id);
      if (!product) return;
      if (product.isSpecial) {
        window.location.href = `./product/index.html?id=${id}`;
        return;
      }
      CartManager.add(product, 1);
    });
  });
}

/* ── Re-render on lang toggle ─────────────────────────────── */
const _origToggle = PetalLang.toggle.bind(PetalLang);
PetalLang.toggle = function () {
  _origToggle();
  loadFeatured();
};
