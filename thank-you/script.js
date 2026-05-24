PetalComponents.init({ root: '../', active: '' });
document.addEventListener('DOMContentLoaded', () => {
  const lang  = PetalLang.getCurrentLang();
  const order = JSON.parse(localStorage.getItem('petaltales_last_order') || 'null');
  const infoEl = document.getElementById('ty-order-info');
  if (order && infoEl) {
    const date = order.date ? new Date(order.date).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB') : '';
    const nameLabel  = lang === 'ar' ? 'الاسم'       : 'Name';
    const cityLabel  = lang === 'ar' ? 'المدينة'     : 'City';
    const totalLabel = lang === 'ar' ? 'الإجمالي'    : 'Total';
    const dateLabel  = lang === 'ar' ? 'تاريخ الطلب' : 'Order Date';
    infoEl.classList.add('has-data');
    infoEl.innerHTML = `
      ${order.customer?.name ? `<div class="ty-order-row"><span>${nameLabel}</span><span>${order.customer.name}</span></div>` : ''}
      ${order.customer?.city ? `<div class="ty-order-row"><span>${cityLabel}</span><span>${order.customer.city}</span></div>` : ''}
      ${order.total          ? `<div class="ty-order-row"><span>${totalLabel}</span><span>${PetalData.formatPrice(order.total)}</span></div>` : ''}
      ${date                 ? `<div class="ty-order-row"><span>${dateLabel}</span><span>${date}</span></div>` : ''}
    `;
  }
  PetalLang.applyTranslations(lang);
});
