/* ============================================================
   PETAL TALES — Cart Manager
   ============================================================ */

const CartManager = {
  KEY: 'petaltales_cart',

  get() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || []; }
    catch { return []; }
  },

  save(items) {
    localStorage.setItem(this.KEY, JSON.stringify(items));
    this.updateBadge();
    window.dispatchEvent(new CustomEvent('cart-updated', { detail: { items } }));
  },

  add(product, qty = 1, options = null) {
    const cart = this.get();
    const key = options ? `${product.id}__${JSON.stringify(options)}` : product.id;
    const existing = cart.find(i => i.key === key);
    
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({
        key,
        id: product.id,
        nameEn: product.nameEn,
        nameAr: product.nameAr,
        price: PetalData.effectivePrice(product),
        image: product.images?.[0] || '',
        qty,
        options,
      });
    }
    this.save(cart);
    this.showAddedToast(product);
  },

  remove(key) {
    const cart = this.get().filter(i => i.key !== key);
    this.save(cart);
  },

  updateQty(key, qty) {
    const cart = this.get();
    const item = cart.find(i => i.key === key);
    if (item) {
      if (qty < 1) { this.remove(key); return; }
      item.qty = qty;
      this.save(cart);
    }
  },

  clear() {
    localStorage.removeItem(this.KEY);
    this.updateBadge();
  },

  getCount() {
    return this.get().reduce((sum, i) => sum + i.qty, 0);
  },

  getSubtotal() {
    return this.get().reduce((sum, i) => sum + (i.price * i.qty), 0);
  },

  updateBadge() {
    document.querySelectorAll('.cart-badge').forEach(el => {
      const count = this.getCount();
      el.textContent = count > 0 ? count : '';
    });
  },

  showAddedToast(product) {
    const lang = PetalLang.getCurrentLang();
    const name = lang === 'ar' ? product.nameAr : product.nameEn;
    const msg = lang === 'ar' 
      ? `تمت الإضافة: ${name} 🌷`
      : `Added to cart: ${name} 🌷`;
    PetalLang.showToast(msg, '🛒');
  },
};

// Update badge on init
document.addEventListener('DOMContentLoaded', () => CartManager.updateBadge());
window.CartManager = CartManager;


/* ============================================================
   PETAL TALES — Language Manager (i18n)
   ============================================================ */

const TRANSLATIONS = {
  en: {
    /* Nav */
    nav_shop:    'Shop',
    nav_contact: 'Contact',
    nav_cart:    'Cart',
    switch_lang: 'عربي',

    /* Common */
    add_to_cart:    'Add to Cart',
    buy_now:        'Buy Now',
    view_product:   'View Product',
    out_of_stock:   'Out of Stock',
    free_shipping:  'Free Shipping',
    in_stock:       'In Stock',
    loading:        'Loading...',
    error:          'Something went wrong.',
    no_results:     'No products found.',
    see_all:        'See All',
    back:           'Back',
    continue:       'Continue',
    save:           'Save',
    cancel:         'Cancel',

    /* Shop */
    shop_title:      'Our Garden',
    shop_subtitle:   'Handcrafted with love for every story',
    search_ph:       'Search flowers...',
    filter_all:      'All',
    sort_label:      'Sort by',
    sort_featured:   'Featured',
    sort_price_low:  'Price: Low to High',
    sort_price_high: 'Price: High to Low',
    sort_newest:     'Newest',

    /* Product */
    qty_label:       'Quantity',
    delivery_label:  'Delivery Date',
    delivery_note:   'Minimum 7 days from today',
    note_label:      'Personal Note (optional)',
    note_ph:         'Write a message for the recipient...',
    drawing_label:   'Describe Your Custom Drawing',
    drawing_ph:      'E.g. A portrait of my mother in her garden, watercolor style...',
    drawing_note:    'Our artist will contact you to finalize the design.',
    related_title:   'You Might Also Love',
    options_label:   'Customize',

    /* Cart */
    cart_title:      'Your Cart',
    cart_empty:      'Your cart is empty',
    cart_empty_sub:  'Discover our beautiful arrangements',
    shop_now:        'Shop Now',
    subtotal:        'Subtotal',
    shipping:        'Shipping',
    shipping_free:   'Free',
    total:           'Total',
    checkout:        'Proceed to Checkout',
    remove:          'Remove',
    free_shipping_msg: 'You\'re {amount} away from free shipping!',
    free_shipping_reached: 'You\'ve unlocked free shipping! 🎉',

    /* Checkout */
    checkout_title:  'Checkout',
    full_name:       'Full Name',
    phone:           'Phone Number',
    email:           'Email (optional)',
    address:         'Street Address',
    city:            'City / Area',
    order_notes:     'Order Notes (optional)',
    payment_title:   'Payment Method',
    payment_cod:     'Cash on Delivery via WhatsApp',
    payment_desc:    'Your order details will be sent via WhatsApp. Our team will confirm and arrange delivery.',
    place_order:     'Place Order via WhatsApp',
    order_summary:   'Order Summary',

    /* Thank You */
    thanks_title:    'Thank You!',
    thanks_sub:      'Your order has been sent via WhatsApp.',
    thanks_desc:     'Our team will confirm your order and arrange delivery. Please keep WhatsApp open.',
    back_to_shop:    'Continue Shopping',

    /* Contact */
    contact_title:   'Get in Touch',
    contact_sub:     'We\'d love to hear from you',
    your_name:       'Your Name',
    your_message:    'Your Message',
    send_message:    'Send Message',
    message_sent:    'Message sent! We\'ll reply within 24 hours 💐',

    /* Footer */
    footer_tagline:  '"Drawn with love... just for you"',
    footer_shop:     'Shop',
    footer_links:    'Quick Links',
    footer_legal:    'Legal',
    footer_contact:  'Contact',
    tos:             'Terms of Service',
    privacy:         'Privacy Policy',
    shipping_policy: 'Shipping & Delivery',
    copyright:       '© 2025 Petal Tales. All rights reserved.',
  },

  ar: {
    nav_shop:    'المتجر',
    nav_contact: 'اتصل بنا',
    nav_cart:    'السلة',
    switch_lang: 'English',

    add_to_cart:    'أضف للسلة',
    buy_now:        'اشتري الآن',
    view_product:   'عرض المنتج',
    out_of_stock:   'غير متوفر',
    free_shipping:  'شحن مجاني',
    in_stock:       'متوفر',
    loading:        'جاري التحميل...',
    error:          'حدث خطأ ما.',
    no_results:     'لم يتم العثور على منتجات.',
    see_all:        'عرض الكل',
    back:           'رجوع',
    continue:       'متابعة',
    save:           'حفظ',
    cancel:         'إلغاء',

    shop_title:      'حديقتنا',
    shop_subtitle:   'مصنوعة بحب لكل قصة',
    search_ph:       'ابحث عن الزهور...',
    filter_all:      'الكل',
    sort_label:      'ترتيب حسب',
    sort_featured:   'المميز',
    sort_price_low:  'السعر: من الأقل للأعلى',
    sort_price_high: 'السعر: من الأعلى للأقل',
    sort_newest:     'الأحدث',

    qty_label:       'الكمية',
    delivery_label:  'تاريخ التسليم',
    delivery_note:   'الحد الأدنى 7 أيام من اليوم',
    note_label:      'رسالة شخصية (اختياري)',
    note_ph:         'اكتب رسالة للمستلم...',
    drawing_label:   'وصف رسمك المخصص',
    drawing_ph:      'مثال: بورتريه لأمي في حديقتها، بأسلوب ألوان مائية...',
    drawing_note:    'سيتواصل معك الفنان لتحديد التصميم النهائي.',
    related_title:   'قد يعجبك أيضاً',
    options_label:   'خصّص',

    cart_title:      'سلة التسوق',
    cart_empty:      'سلتك فارغة',
    cart_empty_sub:  'اكتشف تشكيلاتنا الجميلة',
    shop_now:        'تسوق الآن',
    subtotal:        'المجموع الفرعي',
    shipping:        'الشحن',
    shipping_free:   'مجاني',
    total:           'الإجمالي',
    checkout:        'إتمام الشراء',
    remove:          'إزالة',
    free_shipping_msg: 'تحتاج {amount} للحصول على شحن مجاني!',
    free_shipping_reached: 'حصلت على شحن مجاني! 🎉',

    checkout_title:  'إتمام الطلب',
    full_name:       'الاسم الكامل',
    phone:           'رقم الهاتف',
    email:           'البريد الإلكتروني (اختياري)',
    address:         'عنوان الشارع',
    city:            'المدينة / المنطقة',
    order_notes:     'ملاحظات الطلب (اختياري)',
    payment_title:   'طريقة الدفع',
    payment_cod:     'الدفع عند الاستلام عبر واتساب',
    payment_desc:    'سيتم إرسال تفاصيل طلبك عبر واتساب. سيقوم فريقنا بالتأكيد وترتيب التسليم.',
    place_order:     'تأكيد الطلب عبر واتساب',
    order_summary:   'ملخص الطلب',

    thanks_title:    'شكراً لك!',
    thanks_sub:      'تم إرسال طلبك عبر واتساب.',
    thanks_desc:     'سيقوم فريقنا بتأكيد طلبك وترتيب التسليم. يرجى إبقاء واتساب مفتوحاً.',
    back_to_shop:    'مواصلة التسوق',

    contact_title:   'تواصل معنا',
    contact_sub:     'يسعدنا سماعك',
    your_name:       'اسمك',
    your_message:    'رسالتك',
    send_message:    'إرسال الرسالة',
    message_sent:    'تم الإرسال! سنرد خلال 24 ساعة 💐',

    footer_tagline:  '"مرسومة بحب... خصيصاً لك"',
    footer_shop:     'المتجر',
    footer_links:    'روابط سريعة',
    footer_legal:    'القانونية',
    footer_contact:  'اتصل بنا',
    tos:             'شروط الخدمة',
    privacy:         'سياسة الخصوصية',
    shipping_policy: 'الشحن والتوصيل',
    copyright:       '© 2025 Petal Tales. جميع الحقوق محفوظة.',
  }
};

const PetalLang = {
  KEY: 'petaltales_lang',

  getCurrentLang() {
    return localStorage.getItem(this.KEY) || 'en';
  },

  setLang(lang) {
    localStorage.setItem(this.KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    this.applyTranslations(lang);
    this.updateLangBtn(lang);
  },

  toggle() {
    const current = this.getCurrentLang();
    this.setLang(current === 'en' ? 'ar' : 'en');
  },

  t(key, replacements = {}) {
    const lang = this.getCurrentLang();
    let text = TRANSLATIONS[lang]?.[key] || TRANSLATIONS['en']?.[key] || key;
    Object.entries(replacements).forEach(([k, v]) => {
      text = text.replace(`{${k}}`, v);
    });
    return text;
  },

  applyTranslations(lang) {
    // Apply [data-en] / [data-ar] attributes
    document.querySelectorAll('[data-en]').forEach(el => {
      el.textContent = lang === 'ar' ? (el.dataset.ar || el.dataset.en) : el.dataset.en;
    });
    // Apply placeholders
    document.querySelectorAll('[data-ph-en]').forEach(el => {
      el.placeholder = lang === 'ar' ? (el.dataset.phAr || el.dataset.phEn) : el.dataset.phEn;
    });
    // Update lang button
    this.updateLangBtn(lang);
  },

  updateLangBtn(lang) {
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.textContent = lang === 'ar' ? 'English' : 'عربي';
    });
  },

  init() {
    const lang = this.getCurrentLang();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.addEventListener('DOMContentLoaded', () => {
      this.applyTranslations(lang);
    });
  },

  /* ── Toast Notifications ──────────────────────────────── */
  showToast(message, icon = '✿') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-icon">${icon}</span> ${message}`;
    container.appendChild(toast);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('show'));
    });
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3000);
  },
};

PetalLang.init();
window.PetalLang = PetalLang;
