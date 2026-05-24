/* ============================================================
   PETAL TALES — Cart Page Script
   ============================================================ */

PetalComponents.init({ root: '../', active: 'cart' });

document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  PetalLang.applyTranslations(PetalLang.getCurrentLang());
});

window.addEventListener('cart-updated', () => renderCart());

function renderCart() {
  const lang   = PetalLang.getCurrentLang();
  const items  = CartManager.get();
  const layout = document.getElementById('cart-layout');
  const empty  = document.getElementById('empty-cart');

  if (items.length === 0) {
    if (layout) layout.style.display = 'none';
    if (empty)  empty.hidden = false;
    return;
  }
  if (layout) layout.style.display = '';
  if (empty)  empty.hidden = true;

  renderItems(items, lang);
  renderSummary(items, lang);
  renderShippingProgress(items, lang);
}

/* ── Items ───────────────────────────────────────────────── */
function renderItems(items, lang) {
  const section = document.getElementById('cart-items-section');
  if (!section) return;

  const removeLabel = lang === 'ar' ? 'إزالة' : 'Remove';

  section.innerHTML = items.map(item => {
    const name      = lang === 'ar' ? item.nameAr : item.nameEn;
    const lineTotal = item.price * item.qty;
    return `
      <div class="cart-item" id="item-${CSS.escape(item.key)}">
        <img class="cart-item-img" src="${item.image}" alt="${name}" loading="lazy">
        <div class="cart-item-body">
          <p class="cart-item-name">${name}</p>
          ${item.options ? `<p class="cart-item-options">${item.options}</p>` : ''}
          <div class="cart-item-footer">
            <span class="cart-item-price">${PetalData.formatPrice(lineTotal)}</span>
            <div class="cart-item-controls">
              <div class="item-qty-control">
                <button class="item-qty-btn" onclick="changeQty('${item.key}', -1)">−</button>
                <span class="item-qty-display">${item.qty}</span>
                <button class="item-qty-btn" onclick="changeQty('${item.key}', 1)">+</button>
              </div>
              <button class="remove-btn" onclick="removeItem('${item.key}')">${removeLabel}</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* ── Summary ─────────────────────────────────────────────── */
function renderSummary(items, lang) {
  const rows    = document.getElementById('summary-rows');
  if (!rows) return;

  const subtotal  = CartManager.getSubtotal();
  const shipping  = PetalData.calcShipping(subtotal);
  const total     = subtotal + shipping;

  const subtotalLabel  = lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal';
  const shippingLabel  = lang === 'ar' ? 'الشحن' : 'Shipping';
  const totalLabel     = lang === 'ar' ? 'الإجمالي' : 'Total';
  const freeLabel      = lang === 'ar' ? 'مجاني 🎉' : 'Free 🎉';

  rows.innerHTML = `
    <div class="summary-row">
      <span>${subtotalLabel}</span>
      <span>${PetalData.formatPrice(subtotal)}</span>
    </div>
    <div class="summary-row">
      <span>${shippingLabel}</span>
      <span>${shipping === 0 ? `<span class="free-label">${freeLabel}</span>` : PetalData.formatPrice(shipping)}</span>
    </div>
    <div class="summary-row total">
      <span>${totalLabel}</span>
      <span>${PetalData.formatPrice(total)}</span>
    </div>
  `;
}

/* ── Shipping progress bar ───────────────────────────────── */
function renderShippingProgress(items, lang) {
  const fill    = document.getElementById('progress-fill');
  const label   = document.getElementById('shipping-progress-label');
  const subtotal = CartManager.getSubtotal();
  const pct      = Math.min(100, (subtotal / 800) * 100);

  if (fill) fill.style.width = `${pct}%`;

  if (label) {
    if (subtotal >= 800) {
      label.innerHTML = lang === 'ar'
        ? '🎉 حصلت على <strong>شحن مجاني</strong>!'
        : '🎉 You\'ve unlocked <strong>Free Shipping</strong>!';
    } else {
      const remaining = PetalData.formatPrice(800 - subtotal);
      label.innerHTML = lang === 'ar'
        ? `تحتاج <strong>${remaining}</strong> للحصول على شحن مجاني`
        : `You're <strong>${remaining}</strong> away from free shipping`;
    }
  }
}

/* ── Actions ─────────────────────────────────────────────── */
function changeQty(key, delta) {
  const item = CartManager.get().find(i => i.key === key);
  if (!item) return;
  CartManager.updateQty(key, item.qty + delta);
}

function removeItem(key) {
  const itemEl = document.getElementById(`item-${CSS.escape(key)}`);
  if (itemEl) {
    itemEl.style.transition = 'all 0.35s ease';
    itemEl.style.opacity    = '0';
    itemEl.style.transform  = 'translateX(40px)';
    itemEl.style.maxHeight  = itemEl.offsetHeight + 'px';
    setTimeout(() => {
      itemEl.style.maxHeight = '0';
      itemEl.style.padding   = '0';
      itemEl.style.margin    = '0';
      setTimeout(() => {
        CartManager.remove(key);
      }, 180);
    }, 200);
  } else {
    CartManager.remove(key);
  }
}
