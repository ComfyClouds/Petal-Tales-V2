/* ============================================================
   PETAL TALES — Contact Page Script
   ============================================================ */

PetalComponents.init({ root: '../', active: 'contact' });

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => document.querySelectorAll('.fade-in').forEach(el => el.classList.add('visible')), 100);
  PetalLang.applyTranslations(PetalLang.getCurrentLang());

  /* Translate select options */
  const lang   = PetalLang.getCurrentLang();
  const select = document.getElementById('c-subject');
  if (select && lang === 'ar') {
    select.querySelectorAll('option').forEach(opt => {
      if (opt.dataset.ar) opt.textContent = opt.dataset.ar;
    });
  }
});

function sendContactMessage() {
  const lang    = PetalLang.getCurrentLang();
  const name    = document.getElementById('c-name')?.value.trim() || '';
  const phone   = document.getElementById('c-phone')?.value.trim() || '';
  const subject = document.getElementById('c-subject')?.value || '';
  const message = document.getElementById('c-message')?.value.trim() || '';

  let valid = true;
  function setErr(id, msg) {
    const el = document.getElementById(id);
    if (el) { el.textContent = msg; el.style.display = msg ? 'block' : 'none'; }
    if (msg) valid = false;
  }

  setErr('c-err-name',    name    ? '' : (lang === 'ar' ? 'الاسم مطلوب' : 'Name is required'));
  setErr('c-err-phone',   phone   ? '' : (lang === 'ar' ? 'رقم الهاتف مطلوب' : 'Phone is required'));
  setErr('c-err-message', message ? '' : (lang === 'ar' ? 'الرسالة مطلوبة' : 'Message is required'));

  if (!valid) return;

  const subjectLabels = {
    order:  { en: 'Order Inquiry',       ar: 'استفسار عن طلب' },
    custom: { en: 'Custom Bouquet',      ar: 'باقة مخصصة' },
    bulk:   { en: 'Bulk / Event Order',  ar: 'طلب جماعي / فعالية' },
    other:  { en: 'Other',               ar: 'أخرى' },
  };
  const subLabel = subjectLabels[subject]?.[lang] || subject;

  const waMessage = `
🌷 *Petal Tales — Contact Message*

👤 *Name:* ${name}
📞 *Phone:* ${phone}
📋 *Subject:* ${subLabel}

💬 *Message:*
${message}
  `.trim();

  const waLink = `https://wa.me/20XXXXXXXXXX?text=${encodeURIComponent(waMessage)}`;
  window.open(waLink, '_blank');

  PetalLang.showToast(
    lang === 'ar' ? '✓ تم الفتح على واتساب!' : '✓ Opening WhatsApp!',
    '💬'
  );

  /* Reset form */
  ['c-name','c-phone','c-message'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
}
