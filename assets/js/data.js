/* ============================================================
   PETAL TALES — Data Layer  (v2 — live backend)
   ============================================================
   Connects to the Google Apps Script Web App backend.
   Falls back to mock data if the backend is unreachable.

   TO ACTIVATE:
   1. Deploy your Apps Script (see backend/README.md)
   2. Paste the Web App URL below as API_BASE_URL
   ============================================================ */

/* ── Configuration ─────────────────────────────────────────
   Replace with your deployed Apps Script Web App URL.
   Format: https://script.google.com/macros/s/YOUR_ID/exec
   ────────────────────────────────────────────────────────── */
const API_BASE_URL = 'https://script.google.com/macros/s/AKfycbxvjkxjqpsrwFme077rzdkcPJKFRM7tDY-oTqmPo55yA8dTSb0pgN_dovy8gKTffTOw/exec';   /* 🔧 Paste your Web App URL here */

/* Fallback settings (used when backend is offline / not configured) */
const WHATSAPP_NUMBER        = '20XXXXXXXXXX'; /* 🔧 Replace */
const STORE_CURRENCY         = 'EGP';
const SHIPPING_COST          = 80;
const SHIPPING_FREE_THRESHOLD = 800;

/* Runtime settings — may be overridden from backend */
let _settings = {
  shippingCost:      SHIPPING_COST,
  freeShippingAt:    SHIPPING_FREE_THRESHOLD,
  whatsappNumber:    WHATSAPP_NUMBER,
  currency:          STORE_CURRENCY,
  deliveryMinDays:   7,
  deliveryMaxMonths: 3,
};

/* ── API Client ─────────────────────────────────────────────
   Thin wrapper around fetch() with timeout + error handling.
   ────────────────────────────────────────────────────────── */
const API = {
  _cache: {},
  _ttl:   60 * 1000, /* cache TTL: 60 seconds */

  async get(params) {
    if (!API_BASE_URL) return null; /* backend not configured */

    const cacheKey = JSON.stringify(params);
    const cached   = this._cache[cacheKey];
    if (cached && Date.now() - cached.ts < this._ttl) {
      return cached.data;
    }

    const url = new URL(API_BASE_URL);
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

    try {
      const controller = new AbortController();
      const timer      = setTimeout(() => controller.abort(), 8000); /* 8s timeout */

      const res  = await fetch(url.toString(), { signal: controller.signal });
      clearTimeout(timer);

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || 'API error');

      this._cache[cacheKey] = { data: json.data, ts: Date.now() };
      return json.data;

    } catch (err) {
      if (err.name === 'AbortError') {
        console.warn('PetalData API timeout — using mock data');
      } else {
        console.warn('PetalData API error:', err.message, '— using mock data');
      }
      return null; /* signal fallback */
    }
  },

  async post(body) {
    if (!API_BASE_URL) return null;
    try {
      const controller = new AbortController();
      const timer      = setTimeout(() => controller.abort(), 10000);

      const res  = await fetch(API_BASE_URL, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
        signal:  controller.signal,
      });
      clearTimeout(timer);

      const json = await res.json();
      return json; /* return full response (ok + data) */
    } catch (err) {
      return { ok: false, error: err.message };
    }
  },

  clearCache() { this._cache = {}; },
};


/* ── Mock Product Data (fallback) ──────────────────────────  */
const MOCK_PRODUCTS = [
  {
    id: 'b001', nameEn: 'Romantic Blush Bouquet', nameAr: 'باقة الوردي الرومانسي',
    category: 'bouquets', price: 349, salePrice: null,
    images: ['https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=600',
             'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=600'],
    descEn: 'A lush arrangement of blush peonies, garden roses, and soft ranunculus.',
    descAr: 'تشكيلة فاخرة من زهور الفاوانيا الوردية وورود الحديقة.',
    inStock: true, featured: true, tags: ['roses','peonies','romantic'], badge: null, isSpecial: false,
  },
  {
    id: 'b002', nameEn: 'Tulip Daydream', nameAr: 'أحلام التوليب',
    category: 'bouquets', price: 299, salePrice: null,
    images: ['https://images.unsplash.com/photo-1490750967868-88df5691cc78?w=600'],
    descEn: 'Twenty perfectly chosen tulips in soft pastels.',
    descAr: 'عشرون زهرة توليب مختارة بعناية.',
    inStock: true, featured: true, tags: ['tulips','pastel'], badge: 'bestseller', isSpecial: false,
  },
  {
    id: 'b003', nameEn: 'Wildflower Whisper', nameAr: 'همسة الزهور البرية',
    category: 'bouquets', price: 279, salePrice: null,
    images: ['https://images.unsplash.com/photo-1444930694458-01babf71870c?w=600'],
    descEn: 'A free-spirited mix of seasonal wildflowers, cotton stems, and eucalyptus.',
    descAr: 'مزيج حر من الزهور الموسمية وأغصان القطن والإيوكاليبتوس.',
    inStock: true, featured: false, tags: ['wildflowers','rustic'], badge: null, isSpecial: false,
  },
  {
    id: 'b004', nameEn: 'Soft Ivory Dream', nameAr: 'حلم العاج الناعم',
    category: 'bouquets', price: 399, salePrice: 329,
    images: ['https://images.unsplash.com/photo-1573461160327-f450e2f13d05?w=600'],
    descEn: 'Ivory roses, white lisianthus, and silver dusty miller.',
    descAr: 'ورود عاجية وليزيانثوس أبيض وميلر مغبر فضي.',
    inStock: true, featured: false, tags: ['ivory','white','elegant'], badge: 'sale', isSpecial: false,
  },
  {
    id: 's001', nameEn: 'Bespoke Portrait Bouquet', nameAr: 'باقة البورتريه المخصصة',
    category: 'special', price: 899, salePrice: null,
    images: ['https://images.unsplash.com/photo-1562184552-997c461abbe6?w=600'],
    descEn: 'A one-of-a-kind bouquet with a hand-drawn portrait tucked inside.',
    descAr: 'باقة فريدة تحتوي على بورتريه مرسوم يدوياً.',
    inStock: true, featured: true, tags: ['custom','portrait','premium'], badge: 'signature', isSpecial: true,
    options: { drawingStyles: ['Pencil Sketch / رسم بالرصاص','Watercolor / ألوان مائية','Digital Art / فن رقمي'], sizes: ['Medium (30 stems)','Large (50 stems)','Grand (75 stems)'] },
  },
  {
    id: 's002', nameEn: 'Anniversary Eternal', nameAr: 'باقة الذكرى الخالدة',
    category: 'special', price: 1199, salePrice: null,
    images: ['https://images.unsplash.com/photo-1574684891174-df6b02ab38d7?w=600'],
    descEn: 'Our grandest arrangement — 100 roses in a heart shape.',
    descAr: 'تشكيلتنا الأفخم — 100 وردة على شكل قلب.',
    inStock: true, featured: true, tags: ['anniversary','luxury','heart'], badge: 'luxury', isSpecial: true,
    options: { colors: ['All Red / أحمر كامل','Pink Ombre / تدرج وردي','White & Blush / أبيض ووردي'] },
  },
  {
    id: 'g001', nameEn: 'Luxury Bloom Box', nameAr: 'علبة الزهور الفاخرة',
    category: 'gifts', price: 599, salePrice: null,
    images: ['https://images.unsplash.com/photo-1561069934-eee225952461?w=600'],
    descEn: 'A curated hatbox filled with roses, scented candle, and luxury chocolates.',
    descAr: 'علبة هات مليئة بالورود والشمعة المعطرة والشوكولاتة الفاخرة.',
    inStock: true, featured: true, tags: ['box','candle','chocolate'], badge: 'popular', isSpecial: false,
  },
  {
    id: 'g002', nameEn: 'Tea & Tulips Set', nameAr: 'مجموعة الشاي والتوليب',
    category: 'gifts', price: 449, salePrice: null,
    images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600'],
    descEn: 'Twelve tulips paired with artisan herbal tea, a ceramic mug, and a linen pouch.',
    descAr: 'اثنا عشر زهرة توليب مع شاي أعشاب حرفي وكوب خزفي.',
    inStock: true, featured: false, tags: ['tea','tulips','cozy'], badge: null, isSpecial: false,
  },
  {
    id: 'g003', nameEn: 'Romance Ritual Kit', nameAr: 'مجموعة طقوس الرومانسية',
    category: 'gifts', price: 799, salePrice: null,
    images: ['https://images.unsplash.com/photo-1591798955741-9ec94b4787d2?w=600'],
    descEn: 'Red roses, rose-scented bath salts, soy candle, silk sleep mask, and champagne truffles.',
    descAr: 'ورود حمراء وأملاح حمام وشمعة وقناع نوم حريري.',
    inStock: true, featured: false, tags: ['romance','luxury','bath'], badge: 'new', isSpecial: false,
  },
  {
    id: 'd001', nameEn: 'Dried Lavender Bundle', nameAr: 'حزمة اللافندر المجفف',
    category: 'dried', price: 249, salePrice: null,
    images: ['https://images.unsplash.com/photo-1468327768560-75b778cbb551?w=600'],
    descEn: 'Fragrant dried lavender tied with a linen bow.',
    descAr: 'لافندر مجفف عطر مربوط بقوس كتاني.',
    inStock: true, featured: false, tags: ['lavender','dried','fragrant'], badge: null, isSpecial: false,
  },
  {
    id: 'd002', nameEn: 'Wildflower Wreath', nameAr: 'إكليل الزهور البرية',
    category: 'dried', price: 389, salePrice: null,
    images: ['https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=600'],
    descEn: 'A handcrafted dried flower wreath with pampas grass and strawflowers.',
    descAr: 'إكليل من الزهور المجففة مصنوع يدوياً.',
    inStock: true, featured: true, tags: ['wreath','pampas','wall'], badge: 'bestseller', isSpecial: false,
  },
  {
    id: 'd003', nameEn: 'Pressed Flower Frame', nameAr: 'إطار الزهور المضغوطة',
    category: 'dried', price: 449, salePrice: null,
    images: ['https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600'],
    descEn: 'A framed composition of beautifully pressed flowers behind glass.',
    descAr: 'تشكيلة مؤطرة من الزهور المضغوطة بجمال خلف الزجاج.',
    inStock: true, featured: false, tags: ['pressed','art','frame'], badge: null, isSpecial: false,
  },
];

/* ── Category Definitions ───────────────────────────────────  */
const CATEGORIES = [
  { id: 'all',      nameEn: 'All',               nameAr: 'الكل',            icon: '✿' },
  { id: 'bouquets', nameEn: 'Bouquets',           nameAr: 'باقات',           icon: '💐' },
  { id: 'special',  nameEn: 'Special Bouquets',   nameAr: 'باقات مميزة',     icon: '🌟' },
  { id: 'gifts',    nameEn: 'Gift Sets',           nameAr: 'مجموعات الهدايا',icon: '🎁' },
  { id: 'dried',    nameEn: 'Dried Flowers',       nameAr: 'زهور مجففة',     icon: '🌿' },
];

const BADGE_LABELS = {
  bestseller: { en: 'Best Seller', ar: 'الأكثر مبيعاً', color: '#E5C76B', text: '#3A2428' },
  sale:       { en: 'Sale',        ar: 'تخفيض',         color: '#D45C6E', text: '#fff'    },
  new:        { en: 'New',         ar: 'جديد',          color: '#7A9E6E', text: '#fff'    },
  signature:  { en: 'Signature',   ar: 'مميز',          color: '#3A2428', text: '#F9C5D1' },
  luxury:     { en: 'Luxury',      ar: 'فاخر',          color: '#8B6E72', text: '#fff'    },
  popular:    { en: 'Popular',     ar: 'شائع',          color: '#DB96A1', text: '#fff'    },
};


/* ── PetalData — Main Data API ──────────────────────────────  */
const PetalData = {

  /* Fetch all products */
  async getProducts() {
    const live = await API.get({ action: 'products' });
    return live || [...MOCK_PRODUCTS];
  },

  /* Get single product by id */
  async getProduct(id) {
    const live = await API.get({ action: 'product', id });
    if (live) return live;
    return MOCK_PRODUCTS.find(p => p.id === id) || null;
  },

  /* Get products by category */
  async getByCategory(cat) {
    const live = await API.get({ action: 'products', category: cat });
    if (live) return live;
    const all = [...MOCK_PRODUCTS];
    return cat === 'all' ? all : all.filter(p => p.category === cat);
  },

  /* Search */
  async search(query, lang = 'en') {
    const live = await API.get({ action: 'search', q: query, lang });
    if (live) return live;
    const q = query.toLowerCase();
    return MOCK_PRODUCTS.filter(p => {
      const name = lang === 'ar' ? p.nameAr : p.nameEn;
      const desc = lang === 'ar' ? p.descAr : p.descEn;
      return name?.toLowerCase().includes(q) || desc?.toLowerCase().includes(q)
          || p.tags?.some(t => t.includes(q));
    });
  },

  /* Get featured products */
  async getFeatured(limit = 6) {
    const live = await API.get({ action: 'featured', limit });
    if (live) return live;
    return MOCK_PRODUCTS.filter(p => p.featured).slice(0, limit);
  },

  /* Get related products */
  async getRelated(productId, limit = 4) {
    const current = await this.getProduct(productId);
    if (!current) return [];
    const all = await this.getProducts();
    return all.filter(p => p.category === current.category && p.id !== productId).slice(0, limit);
  },

  /* Load settings from backend */
  async loadSettings() {
    const live = await API.get({ action: 'settings' });
    if (live) Object.assign(_settings, live);
    return _settings;
  },

  /* ── Order placement ────────────────────────────────────── */
  async placeOrder(orderData) {
    /* Try live backend first */
    if (API_BASE_URL) {
      const result = await API.post({ action: 'place_order', ...orderData });
      if (result && result.ok) {
        return {
          ok:           true,
          orderId:      result.data.orderId,
          whatsappLink: result.data.whatsappLink,
        };
      }
    }
    /* Fallback: build WA link client-side */
    return {
      ok:           true,
      orderId:      this._genOrderId(),
      whatsappLink: this.buildWhatsAppLink(orderData),
    };
  },

  /* ── Contact message ────────────────────────────────────── */
  async sendContact(data) {
    if (API_BASE_URL) {
      const result = await API.post({ action: 'contact', ...data });
      return result;
    }
    /* Fallback: open WhatsApp */
    const msg = `📩 Contact from ${data.name}\n📞 ${data.phone}\n\n${data.message}`;
    window.open(`https://wa.me/${_settings.whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank');
    return { ok: true };
  },

  /* ── Helpers ────────────────────────────────────────────── */
  formatPrice(amount) {
    return `${parseFloat(amount || 0).toLocaleString()} ${_settings.currency}`;
  },

  effectivePrice(product) {
    return product.salePrice || product.price;
  },

  calcShipping(subtotal) {
    return subtotal >= _settings.freeShippingAt ? 0 : _settings.shippingCost;
  },

  getSettings() { return { ..._settings }; },

  _genOrderId() {
    const d = new Date();
    const pad = n => String(n).padStart(2,'0');
    return `PT-${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}-${Math.floor(1000+Math.random()*9000)}`;
  },

  buildWhatsAppLink(order) {
    const { customer, items, subtotal, shipping, total, notes, deliveryDate, drawingRequest } = order;

    const itemLines = (items || []).map(item => {
      let line = `• ${item.nameEn} (${item.nameAr}) × ${item.qty} = ${this.formatPrice(item.lineTotal)}`;
      if (item.options) line += `\n  ↳ ${item.options}`;
      return line;
    }).join('\n');

    const shippingStr = shipping === 0 ? 'مجاني / Free 🎉' : this.formatPrice(shipping);

    const message = `
🌷 *طلب جديد — Petal Tales* 🌷

👤 *الاسم / Name:* ${customer.name}
📞 *الهاتف / Phone:* ${customer.phone}
📍 *العنوان / Address:* ${customer.address}, ${customer.city}

━━━━━━━━━━━━━━━
🛒 *تفاصيل الطلب / Order Details:*
${itemLines}
━━━━━━━━━━━━━━━

📦 *المجموع الفرعي / Subtotal:* ${this.formatPrice(subtotal)}
🚚 *الشحن / Shipping:* ${shippingStr}
💰 *الإجمالي / Total:* ${this.formatPrice(total)}

${deliveryDate    ? `📅 *تاريخ التسليم / Delivery Date:* ${deliveryDate}` : ''}
${drawingRequest  ? `🎨 *طلب الرسم / Drawing:* ${drawingRequest}` : ''}
${notes           ? `📝 *ملاحظات / Notes:* ${notes}` : ''}

💵 *الدفع / Payment:* Cash on Delivery
    `.trim();

    return `https://wa.me/${_settings.whatsappNumber}?text=${encodeURIComponent(message)}`;
  },
};

/* Load settings from backend on startup (non-blocking) */
PetalData.loadSettings().catch(() => {});

window.PetalData    = PetalData;
window.CATEGORIES   = CATEGORIES;
window.BADGE_LABELS = BADGE_LABELS;
