/* ============================================================
   PETAL TALES — Checkout Script (v2 — live backend)
   ============================================================ */

PetalComponents.init({ root: '../', active: '' });

document.addEventListener('DOMContentLoaded', () => {
  const items = CartManager.get();
  if (!items.length) { window.location.href = '../cart/index.html'; return; }
  renderSummary(items);
  setTimeout(() => {
    document.querySelectorAll('.fade-in').forEach(el => el.classList.add('visible'));
  }, 100);
  PetalLang.applyTranslations(PetalLang.getCurrentLang());
});

function renderSummary(items) {
  const lang     = PetalLang.getCurrentLang();
  const listEl   = document.getElementById('checkout-items-list');
  const totalsEl = document.getElementById('checkout-totals');
  if (!listEl || !totalsEl) return;

  listEl.innerHTML = items.map(item => {
    const name = lang === 'ar' ? item.nameAr : item.nameEn;
    return `
      <div class="checkout-item">
        <img class="checkout-item-img" src="${item.image}" alt="${name}" loading="lazy">
        <div class="checkout-item-info">
          <p class="checkout-item-name">${name}</p>
          <p class="checkout-item-qty">× ${item.qty}</p>
        </div>
        <span class="checkout-item-price">${PetalData.formatPrice(item.price * item.qty)}</span>
      </div>`;
  }).join('');

  const subtotal  = CartManager.getSubtotal();
  const shipping  = PetalData.calcShipping(subtotal);
  const total     = subtotal + shipping;
  const freeLabel = lang === 'ar' ? 'مجاني 🎉' : 'Free 🎉';

  totalsEl.innerHTML = `
    <div class="totals-row">
      <span>${lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span>
      <span>${PetalData.formatPrice(subtotal)}</span>
    </div>
    <div class="totals-row">
      <span>${lang === 'ar' ? 'الشحن' : 'Shipping'}</span>
      <span>${shipping === 0 ? freeLabel : PetalData.formatPrice(shipping)}</span>
    </div>
    <div class="totals-row grand-total">
      <span>${lang === 'ar' ? 'الإجمالي' : 'Total'}</span>
      <span>${PetalData.formatPrice(total)}</span>
    </div>`;
}

async function placeOrder() {
  const lang    = PetalLang.getCurrentLang();
  const name    = document.getElementById('full-name')?.value.trim() || '';
  const phone   = document.getElementById('phone')?.value.trim() || '';
  const address = document.getElementById('address')?.value.trim() || '';
  const city    = document.getElementById('city')?.value.trim() || '';
  const notes   = document.getElementById('order-notes')?.value.trim() || '';

  /* Validation */
  let valid = true;
  function setErr(id, msg) {
    const el = document.getElementById(id);
    if (el) { el.textContent = msg; el.style.display = msg ? 'block' : 'none'; }
    if (msg) valid = false;
  }
  setErr('err-name',    name    ? '' : (lang === 'ar' ? 'الاسم مطلوب' : 'Name is required'));
  setErr('err-phone',   phone   ? '' : (lang === 'ar' ? 'رقم الهاتف مطلوب' : 'Phone is required'));
  setErr('err-address', address ? '' : (lang === 'ar' ? 'العنوان مطلوب' : 'Address is required'));
  setErr('err-city',    city    ? '' : (lang === 'ar' ? 'المدينة مطلوبة' : 'City is required'));
  if (!valid) {
    PetalLang.showToast(lang === 'ar' ? '⚠️ يرجى تعبئة الحقول المطلوبة' : '⚠️ Please fill in all required fields','⚠️');
    return;
  }

  /* Disable button + show loading */
  const btn = document.getElementById('place-order-btn');
  if (btn) { btn.disabled = true; btn.style.opacity = '0.7'; }

  const items    = CartManager.get();
  const subtotal = CartManager.getSubtotal();
  const shipping = PetalData.calcShipping(subtotal);
  const total    = subtotal + shipping;

  const orderItems = items.map(item => ({
    id:        item.id,
    nameEn:    item.nameEn,
    nameAr:    item.nameAr,
    price:     item.price,
    qty:       item.qty,
    lineTotal: item.price * item.qty,
    options:   item.options || '',
  }));

  /* Submit to backend (or fallback to client-side WA link) */
  const result = await PetalData.placeOrder({
    customer: { name, phone, address, city },
    items:    orderItems,
    subtotal, shipping, total, notes,
  });

  /* Save last order for thank-you page */
  localStorage.setItem('petaltales_last_order', JSON.stringify({
    orderId:  result.orderId,
    customer: { name, phone, city },
    total,
    date: new Date().toISOString(),
  }));

  CartManager.clear();

  /* Open WhatsApp */
  window.open(result.whatsappLink, '_blank');
  window.location.href = '../thank-you/index.html';
}
