/* ============================================================
   PETAL TALES — Shop Page Script
   ============================================================ */

PetalComponents.init({ root: '../', active: 'shop' });

let allProducts = [];
let currentCat  = 'all';
let currentSort = 'featured';
let searchQuery = '';

/* ── Init ─────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {
  initCategoryPills();
  initSearch();
  initSort();
  await loadProducts();
  hideLoader();
  checkHashCategory();
});

function hideLoader() {
  const loader = document.getElementById('page-loader');
  if (loader) setTimeout(() => loader.classList.add('hidden'), 300);
}

function checkHashCategory() {
  const hash = window.location.hash.replace('#','');
  const validCats = ['bouquets','special','gifts','dried'];
  if (validCats.includes(hash)) {
    setCategory(hash);
  }
}

/* ── Category Pills ───────────────────────────────────────── */
function initCategoryPills() {
  const lang      = PetalLang.getCurrentLang();
  const container = document.getElementById('category-pills');
  if (!container) return;

  container.innerHTML = CATEGORIES.map(cat => `
    <button
      class="cat-pill ${cat.id === 'all' ? 'active' : ''}"
      data-cat="${cat.id}"
      role="tab"
      aria-selected="${cat.id === 'all'}"
    >
      <span class="cat-pill-icon" aria-hidden="true">${cat.icon}</span>
      <span data-en="${cat.nameEn}" data-ar="${cat.nameAr}">${lang === 'ar' ? cat.nameAr : cat.nameEn}</span>
    </button>
  `).join('');

  container.addEventListener('click', (e) => {
    const pill = e.target.closest('.cat-pill');
    if (!pill) return;
    setCategory(pill.dataset.cat);
  });
}

function setCategory(cat) {
  currentCat = cat;
  document.querySelectorAll('.cat-pill').forEach(p => {
    const isActive = p.dataset.cat === cat;
    p.classList.toggle('active', isActive);
    p.setAttribute('aria-selected', isActive);
  });
  renderProducts();
}

/* ── Search ───────────────────────────────────────────────── */
function initSearch() {
  const input = document.getElementById('search-input');
  const clear = document.getElementById('search-clear');
  if (!input) return;

  input.addEventListener('input', debounce(() => {
    searchQuery = input.value.trim();
    clear.classList.toggle('visible', searchQuery.length > 0);
    renderProducts();
  }, 260));

  clear?.addEventListener('click', () => {
    input.value = '';
    searchQuery = '';
    clear.classList.remove('visible');
    input.focus();
    renderProducts();
  });
}

/* ── Sort ─────────────────────────────────────────────────── */
function initSort() {
  const select = document.getElementById('sort-select');
  if (!select) return;
  select.addEventListener('change', () => {
    currentSort = select.value;
    renderProducts();
  });
}

/* ── Load Products ────────────────────────────────────────── */
async function loadProducts() {
  renderSkeletons(8);
  allProducts = await PetalData.getProducts();
  renderProducts();
}

/* ── Render ───────────────────────────────────────────────── */
function renderProducts() {
  const lang    = PetalLang.getCurrentLang();
  const grid    = document.getElementById('products-grid');
  const noRes   = document.getElementById('no-results');
  const meta    = document.getElementById('results-meta');
  if (!grid) return;

  let filtered = [...allProducts];

  /* Filter by category */
  if (currentCat !== 'all') {
    filtered = filtered.filter(p => p.category === currentCat);
  }

  /* Filter by search */
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(p => {
      const name = lang === 'ar' ? p.nameAr : p.nameEn;
      const desc = lang === 'ar' ? p.descAr : p.descEn;
      return name?.toLowerCase().includes(q)
        || desc?.toLowerCase().includes(q)
        || (p.tags && p.tags.some(t => t.toLowerCase().includes(q)));
    });
  }

  /* Sort */
  filtered = sortProducts(filtered, currentSort);

  /* Update meta */
  if (meta) {
    const count = filtered.length;
    meta.textContent = lang === 'ar'
      ? `${count} منتج`
      : `${count} product${count !== 1 ? 's' : ''}`;
  }

  /* Render */
  if (filtered.length === 0) {
    grid.innerHTML = '';
    if (noRes) noRes.hidden = false;
    return;
  }
  if (noRes) noRes.hidden = true;

  grid.innerHTML = filtered.map((p, i) => buildProductCard(p, lang, i)).join('');

  /* Animate cards in */
  grid.querySelectorAll('.product-card').forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(24px)';
    setTimeout(() => {
      card.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, i * 60);
  });

  /* Click to product page */
  grid.querySelectorAll('[data-product-id]').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('.card-btn')) return; /* handled by quick-add */
      const id = el.dataset.productId;
      window.location.href = `../product/index.html?id=${id}`;
    });
  });

  /* Quick add to cart */
  grid.querySelectorAll('.card-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id      = btn.closest('[data-product-id]').dataset.productId;
      const product = allProducts.find(p => p.id === id);
      if (!product) return;
      if (product.isSpecial) {
        window.location.href = `../product/index.html?id=${id}`;
        return;
      }
      CartManager.add(product, 1);
      btn.textContent = '✓';
      btn.style.background = 'var(--burgundy)';
      btn.style.color = 'var(--cream)';
      setTimeout(() => {
        btn.innerHTML = cartIconSVG();
        btn.style.background = '';
        btn.style.color = '';
      }, 1500);
    });
  });

  /* Quick add overlay */
  grid.querySelectorAll('.card-quick-add').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = el.closest('[data-product-id]').dataset.productId;
      const product = allProducts.find(p => p.id === id);
      if (!product) return;
      if (product.isSpecial) {
        window.location.href = `../product/index.html?id=${id}`;
        return;
      }
      CartManager.add(product, 1);
    });
  });
}

function sortProducts(arr, sort) {
  switch (sort) {
    case 'price_low':  return [...arr].sort((a,b) => PetalData.effectivePrice(a) - PetalData.effectivePrice(b));
    case 'price_high': return [...arr].sort((a,b) => PetalData.effectivePrice(b) - PetalData.effectivePrice(a));
    case 'featured':   return [...arr].sort((a,b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    default:           return arr;
  }
}

/* ── Build Card HTML ──────────────────────────────────────── */
function buildProductCard(p, lang, i) {
  const name  = lang === 'ar' ? p.nameAr   : p.nameEn;
  const desc  = lang === 'ar' ? p.descAr   : p.descEn;
  const cat   = CATEGORIES.find(c => c.id === p.category);
  const catLabel = lang === 'ar' ? cat?.nameAr : cat?.nameEn;
  const effectivePrice = PetalData.effectivePrice(p);
  const imgSrc = p.images?.[0] || 'https://images.unsplash.com/photo-1490750967868-88df5691cc78?w=600';
  const addLabel = p.isSpecial
    ? (lang === 'ar' ? 'تخصيص' : 'Customize')
    : (lang === 'ar' ? 'أضف للسلة' : 'Add to Cart');
  const quickAddLabel = p.isSpecial
    ? (lang === 'ar' ? '← تخصيص' : 'Customize →')
    : (lang === 'ar' ? '← أضف للسلة' : 'Add to Cart →');

  let badgeHTML = '';
  if (p.badge && BADGE_LABELS[p.badge]) {
    const b = BADGE_LABELS[p.badge];
    badgeHTML = `<span class="card-badge" style="background:${b.color};color:${b.text}">${lang === 'ar' ? b.ar : b.en}</span>`;
  }

  return `
    <article class="product-card" data-product-id="${p.id}" role="listitem" tabindex="0" aria-label="${name}">
      <div class="card-img-wrap">
        <img class="card-img" src="${imgSrc}" alt="${name}" loading="${i < 4 ? 'eager' : 'lazy'}">
        ${badgeHTML}
        <div class="card-quick-add" role="button" aria-label="${addLabel}">
          <span>🛒</span> ${quickAddLabel}
        </div>
      </div>
      <div class="card-body">
        <span class="card-cat">${catLabel || ''}</span>
        <h3 class="card-name">${name}</h3>
        <p class="card-desc">${desc}</p>
        <div class="card-footer">
          <div class="card-price">
            <span class="price-current">${PetalData.formatPrice(effectivePrice)}</span>
            ${p.salePrice ? `<span class="price-original">${PetalData.formatPrice(p.price)}</span>` : ''}
          </div>
          <button class="card-btn" aria-label="${addLabel}">
            ${cartIconSVG()}
          </button>
        </div>
      </div>
    </article>
  `;
}

function cartIconSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>`;
}

/* ── Skeleton placeholders ────────────────────────────────── */
function renderSkeletons(count) {
  const grid = document.getElementById('products-grid');
  if (!grid) return;
  grid.innerHTML = Array.from({length: count}, () => `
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
}

/* ── Lang re-render on toggle ─────────────────────────────── */
const _origToggle = PetalLang.toggle.bind(PetalLang);
PetalLang.toggle = function() {
  _origToggle();
  initCategoryPills();
  renderProducts();
  updateLoaderText();
};

function updateLoaderText() {
  const el = document.getElementById('loader-text');
  if (!el) return;
  const lang = PetalLang.getCurrentLang();
  el.textContent = lang === 'ar' ? 'جاري تحميل الحديقة...' : 'Loading our garden...';
}

/* ── Utility ──────────────────────────────────────────────── */
function debounce(fn, delay) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
}
