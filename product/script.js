/* ============================================================
   PETAL TALES — Product Page Script
   ============================================================ */

PetalComponents.init({ root: '../', active: '' });

let product   = null;
let qty       = 1;
let selOptions = {};
let currentImgIndex = 0;

/* ── Init ─────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const id     = params.get('id');

  if (!id) { window.location.href = '../shop/index.html'; return; }

  product = await PetalData.getProduct(id);
  if (!product) { window.location.href = '../shop/index.html'; return; }

  const lang = PetalLang.getCurrentLang();
  document.title = `${lang === 'ar' ? product.nameAr : product.nameEn} — Petal Tales`;

  renderProduct();
  await loadRelated();
  hideLoader();
});

function hideLoader() {
  const loader = document.getElementById('page-loader');
  if (loader) setTimeout(() => loader.classList.add('hidden'), 300);
}

/* ── Render product ───────────────────────────────────────── */
function renderProduct() {
  const lang        = PetalLang.getCurrentLang();
  const main        = document.getElementById('product-main');
  if (!main) return;

  const name        = lang === 'ar' ? product.nameAr : product.nameEn;
  const desc        = lang === 'ar' ? product.descAr : product.descEn;
  const cat         = (window.CATEGORIES || []).find(c => c.id === product.category);
  const catLabel    = lang === 'ar' ? cat?.nameAr : cat?.nameEn;
  const effPrice    = PetalData.effectivePrice(product);
  const imgs        = product.images?.length ? product.images : ['https://images.unsplash.com/photo-1490750967868-88df5691cc78?w=800'];
  const thumbHTML   = imgs.map((src, i) => `
    <div class="gallery-thumb ${i === 0 ? 'active' : ''}" data-index="${i}">
      <img src="${src}" alt="${name} ${i+1}">
    </div>
  `).join('');

  let badgeHTML = '';
  if (product.badge && BADGE_LABELS[product.badge]) {
    const b = BADGE_LABELS[product.badge];
    badgeHTML = `<span class="gallery-badge" style="background:${b.color};color:${b.text}">${lang === 'ar' ? b.ar : b.en}</span>`;
  }

  /* ── Special bouquet options ── */
  let optionsHTML = '';
  if (product.isSpecial && product.options) {
    const optRows = Object.entries(product.options).map(([key, values]) => {
      const labelMap = {
        drawingStyles: { en: 'Drawing Style', ar: 'أسلوب الرسم' },
        sizes:         { en: 'Size',          ar: 'الحجم'       },
        colors:        { en: 'Color Theme',   ar: 'نظام الألوان'},
      };
      const label = labelMap[key]?.[lang] || key;
      const chips = values.map((v, i) => {
        const parts = v.split('/');
        const display = lang === 'ar' ? (parts[1]?.trim() || parts[0]) : parts[0].trim();
        return `<span class="option-chip ${i === 0 ? 'selected' : ''}" data-key="${key}" data-value="${v}">${display}</span>`;
      }).join('');
      selOptions[key] = values[0]; /* default select first */
      return `
        <div class="option-row">
          <label class="option-label">${label}</label>
          <div class="option-chips">${chips}</div>
        </div>
      `;
    }).join('');

    const titleLabel = lang === 'ar' ? 'خصّص باقتك' : 'Customize Your Bouquet';
    optionsHTML = `
      <div class="options-block">
        <p class="options-block-title">${titleLabel}</p>
        ${optRows}
      </div>
    `;
  }

  /* ── Delivery date (special only) ── */
  let deliveryHTML = '';
  if (product.isSpecial) {
    const today    = new Date();
    const minDate  = new Date(today); minDate.setDate(today.getDate() + 7);
    const maxDate  = new Date(today); maxDate.setMonth(today.getMonth() + 3);
    const fmt      = d => d.toISOString().split('T')[0];
    const dlLabel  = lang === 'ar' ? 'تاريخ التسليم المطلوب' : 'Requested Delivery Date';
    const dlNote   = lang === 'ar' ? '⏳ الحد الأدنى 7 أيام من اليوم' : '⏳ Minimum 7 days from today';
    deliveryHTML = `
      <div class="delivery-section">
        <label class="form-label" for="delivery-date">${dlLabel}</label>
        <input type="date" id="delivery-date" class="form-input"
          min="${fmt(minDate)}" max="${fmt(maxDate)}" value="${fmt(minDate)}">
        <p class="delivery-hint">${dlNote}</p>
      </div>
    `;
  }

  /* ── Note field ── */
  const noteLabel  = lang === 'ar' ? 'رسالة شخصية (اختياري)' : 'Personal Note (optional)';
  const notePH     = lang === 'ar' ? 'اكتب رسالة للمستلم...' : 'Write a message for the recipient...';

  /* ── Drawing request (special only) ── */
  let drawingHTML = '';
  if (product.isSpecial) {
    const drLabel = lang === 'ar' ? 'وصف رسمك المخصص' : 'Describe Your Custom Drawing';
    const drPH    = lang === 'ar' ? 'مثال: بورتريه لأمي في حديقتها بألوان مائية...' : 'E.g. A portrait of my mother in her garden, watercolor style...';
    const drNote  = lang === 'ar' ? '🎨 سيتواصل معك الفنان لتحديد التصميم النهائي.' : '🎨 Our artist will contact you to finalize the design.';
    drawingHTML = `
      <div class="form-group">
        <label class="form-label" for="drawing-request">${drLabel}</label>
        <textarea id="drawing-request" class="form-textarea" placeholder="${drPH}" rows="4"></textarea>
        <p class="delivery-hint">${drNote}</p>
      </div>
    `;
  }

  const addLabel  = lang === 'ar' ? (product.isSpecial ? 'أضف للسلة' : 'أضف للسلة') : 'Add to Cart';
  const qtyLabel  = lang === 'ar' ? 'الكمية' : 'Quantity';
  const shopLink  = `../shop/index.html`;
  const shopLabel = lang === 'ar' ? 'المتجر' : 'Shop';
  const deliveryBadge = lang === 'ar' ? '🚚 توصيل سريع في جميع أنحاء مصر' : '🚚 Fast delivery across Egypt';
  const cashBadge     = lang === 'ar' ? '💵 الدفع عند الاستلام' : '💵 Cash on Delivery';

  main.innerHTML = `
    <div class="container">
      <!-- Breadcrumb -->
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${shopLink}">${shopLabel}</a>
        <span class="breadcrumb-sep">›</span>
        <span>${catLabel || ''}</span>
        <span class="breadcrumb-sep">›</span>
        <span>${name}</span>
      </nav>

      <div class="product-layout">
        <!-- Gallery -->
        <div class="gallery-wrap fade-in">
          <div class="gallery-main" id="gallery-main" role="button" tabindex="0" aria-label="Click to enlarge">
            <img class="gallery-main-img" id="gallery-main-img" src="${imgs[0]}" alt="${name}">
            ${badgeHTML}
          </div>
          ${imgs.length > 1 ? `<div class="gallery-thumbs" id="gallery-thumbs">${thumbHTML}</div>` : ''}
        </div>

        <!-- Details -->
        <div class="product-details fade-in">
          <p class="product-eyebrow">${catLabel || ''}</p>
          <h1 class="product-name">${name}</h1>

          <div class="product-price-row">
            <span class="product-price-current">${PetalData.formatPrice(effPrice)}</span>
            ${product.salePrice ? `<span class="product-price-original">${PetalData.formatPrice(product.price)}</span>` : ''}
          </div>

          <p class="product-desc">${desc}</p>

          <!-- Delivery badges -->
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span class="delivery-badge">${deliveryBadge}</span>
            <span class="delivery-badge">${cashBadge}</span>
          </div>

          ${optionsHTML}
          ${deliveryHTML}

          <!-- Personal note -->
          <div class="form-group">
            <label class="form-label" for="personal-note">${noteLabel}</label>
            <textarea id="personal-note" class="form-textarea" placeholder="${notePH}" rows="3"></textarea>
          </div>

          ${drawingHTML}

          <!-- Quantity + Add to cart -->
          <div class="qty-cta-row">
            <div class="qty-control" aria-label="${qtyLabel}">
              <button class="qty-btn" id="qty-minus" aria-label="Decrease quantity">−</button>
              <span class="qty-display" id="qty-display">1</span>
              <button class="qty-btn" id="qty-plus" aria-label="Increase quantity">+</button>
            </div>
            <button class="add-cart-btn" id="add-cart-btn">
              🛒 ${addLabel}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Lightbox -->
    <div class="lightbox" id="lightbox" role="dialog" aria-label="Image viewer">
      <span class="lightbox-close" id="lightbox-close" aria-label="Close">×</span>
      <img id="lightbox-img" src="" alt="${name}">
    </div>
  `;

  /* Bind events */
  bindQtyControls();
  bindGallery(imgs);
  bindOptionChips();
  bindAddToCart();
  bindLightbox(imgs[0]);

  /* Scroll fade-in */
  setTimeout(() => {
    document.querySelectorAll('.fade-in').forEach(el => el.classList.add('visible'));
  }, 100);
}

/* ── Quantity controls ────────────────────────────────────── */
function bindQtyControls() {
  document.getElementById('qty-minus')?.addEventListener('click', () => {
    if (qty > 1) { qty--; document.getElementById('qty-display').textContent = qty; }
  });
  document.getElementById('qty-plus')?.addEventListener('click', () => {
    qty++;
    document.getElementById('qty-display').textContent = qty;
  });
}

/* ── Gallery ─────────────────────────────────────────────── */
function bindGallery(imgs) {
  const thumbs = document.querySelectorAll('.gallery-thumb');
  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      const idx = parseInt(thumb.dataset.index);
      setGalleryImg(idx, imgs);
    });
  });
}

function setGalleryImg(idx, imgs) {
  currentImgIndex = idx;
  const mainImg = document.getElementById('gallery-main-img');
  if (mainImg) {
    mainImg.style.opacity = '0';
    setTimeout(() => {
      mainImg.src = imgs[idx];
      mainImg.style.opacity = '1';
    }, 180);
  }
  document.querySelectorAll('.gallery-thumb').forEach((t, i) => {
    t.classList.toggle('active', i === idx);
  });
  document.getElementById('lightbox-img').src = imgs[idx];
}

/* ── Lightbox ─────────────────────────────────────────────── */
function bindLightbox(initialSrc) {
  const lbox      = document.getElementById('lightbox');
  const lboxImg   = document.getElementById('lightbox-img');
  const lboxClose = document.getElementById('lightbox-close');
  const mainGallery = document.getElementById('gallery-main');

  if (lboxImg) lboxImg.src = initialSrc;

  mainGallery?.addEventListener('click', () => { if (lbox) lbox.classList.add('open'); });
  mainGallery?.addEventListener('keydown', e => { if (e.key === 'Enter') lbox?.classList.add('open'); });
  lboxClose?.addEventListener('click', () => lbox?.classList.remove('open'));
  lbox?.addEventListener('click', (e) => { if (e.target === lbox) lbox.classList.remove('open'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') lbox?.classList.remove('open'); });
}

/* ── Option chips ─────────────────────────────────────────── */
function bindOptionChips() {
  document.querySelectorAll('.option-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const key = chip.dataset.key;
      document.querySelectorAll(`.option-chip[data-key="${key}"]`).forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      selOptions[key] = chip.dataset.value;
    });
  });
}

/* ── Add to Cart ─────────────────────────────────────────── */
function bindAddToCart() {
  const btn = document.getElementById('add-cart-btn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const lang          = PetalLang.getCurrentLang();
    const note          = document.getElementById('personal-note')?.value?.trim() || '';
    const drawingReq    = document.getElementById('drawing-request')?.value?.trim() || '';
    const deliveryDate  = document.getElementById('delivery-date')?.value || '';

    /* Validation for special bouquets */
    if (product.isSpecial) {
      if (!deliveryDate) {
        PetalLang.showToast(
          lang === 'ar' ? '⚠️ يرجى اختيار تاريخ التسليم' : '⚠️ Please select a delivery date',
          '📅'
        );
        return;
      }
    }

    /* Build options string */
    let optionsStr = '';
    if (Object.keys(selOptions).length) {
      optionsStr = Object.entries(selOptions).map(([k, v]) => {
        const parts = v.split('/');
        return lang === 'ar' ? (parts[1]?.trim() || parts[0]) : parts[0].trim();
      }).join(' | ');
    }
    if (note)         optionsStr += (optionsStr ? ' | ' : '') + `Note: ${note}`;
    if (drawingReq)   optionsStr += ` | Drawing: ${drawingReq}`;
    if (deliveryDate) optionsStr += ` | Delivery: ${deliveryDate}`;

    CartManager.add(product, qty, optionsStr || null);

    /* Button feedback */
    btn.classList.add('added');
    const original = btn.innerHTML;
    btn.innerHTML  = lang === 'ar' ? '✓ تمت الإضافة!' : '✓ Added to Cart!';
    setTimeout(() => {
      btn.classList.remove('added');
      btn.innerHTML = original;
    }, 2000);
  });
}

/* ── Related Products ─────────────────────────────────────── */
async function loadRelated() {
  const related = await PetalData.getRelated(product.id, 4);
  const section = document.getElementById('related-section');
  const grid    = document.getElementById('related-grid');
  if (!section || !grid || !related.length) return;

  const lang = PetalLang.getCurrentLang();
  section.hidden = false;

  grid.innerHTML = related.map(p => {
    const n = lang === 'ar' ? p.nameAr : p.nameEn;
    const img = p.images?.[0] || '';
    return `
      <div class="related-card" onclick="window.location.href='../product/index.html?id=${p.id}'">
        <img class="related-card-img" src="${img}" alt="${n}" loading="lazy">
        <div class="related-card-body">
          <p class="related-card-name">${n}</p>
          <p class="related-card-price">${PetalData.formatPrice(PetalData.effectivePrice(p))}</p>
        </div>
      </div>
    `;
  }).join('');
}
