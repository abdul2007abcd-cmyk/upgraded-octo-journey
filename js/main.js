// ─── CONFIG ───────────────────────────────────────────────────────────────────
const SUPABASE_URL = 'https://oizzuzgiixqruboibazq.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9penp1emdpaXhxcnVib2liYXpxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwNjI4NzIsImV4cCI6MjA4ODYzODg3Mn0.DC7H_TkHQEa2aCV-slErh6-Vir5ZBF9G79oJufoUnEc';
const WHATSAPP_NUMBER = '919445883798';

// ─── SUPABASE CLIENT ─────────────────────────────────────────────────────────
// Initialized after DOM ready since supabase-js loads via script tag
let _sb = null;
function getSB() {
  if (!_sb && typeof supabase !== 'undefined') {
    _sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }
  return _sb;
}

// ─── FETCH ALL LAPTOPS ────────────────────────────────────────────────────────
function showDebug(msg) {
  const b = document.getElementById('debugBanner');
  if (b) { b.style.display = 'block'; b.innerHTML = '⚠️ ' + msg; }
  console.error('[SmartTech]', msg);
}

async function fetchLaptops() {
  // Try supabase-js client first
  const sb = getSB();
  if (sb) {
    try {
      const { data, error } = await sb.from('laptops').select('*').order('id', { ascending: false });
      if (!error && Array.isArray(data) && data.length > 0) {
        console.log('[fetchLaptops] ✅ Got', data.length, 'laptops');
        return data;
      }
      if (error) {
        showDebug('Supabase error: ' + (error.message || JSON.stringify(error)) +
          '<br><br><strong>Fix:</strong> Go to Supabase Dashboard → Table Editor → laptops → RLS → Add policy "Enable read for all users" or disable RLS.');
        return [];
      }
      if (Array.isArray(data) && data.length === 0) {
        showDebug('Database returned 0 laptops. Either the table is empty OR Row Level Security (RLS) is blocking access.' +
          '<br><br><strong>Fix in Supabase Dashboard:</strong> Table Editor → laptops → RLS → disable it or add SELECT policy for anon role.');
        return [];
      }
    } catch(e) {
      console.warn('[fetchLaptops] supabase-js threw:', e);
    }
  }
  // Fallback: raw REST fetch
  try {
    const res = await fetch(SUPABASE_URL + '/rest/v1/laptops?select=*&order=id.desc', {
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': 'Bearer ' + SUPABASE_KEY,
        'Accept': 'application/json'
      }
    });
    if (!res.ok) {
      const errText = await res.text();
      showDebug('REST API error ' + res.status + ': ' + errText +
        '<br><br><strong>If 401/403:</strong> Check your Supabase anon key and RLS policies.');
      return [];
    }
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      console.log('[fetchLaptops] ✅ REST got', data.length, 'rows');
      return data;
    }
    showDebug('REST returned empty array. Check RLS policies in Supabase Dashboard → Authentication → Policies.');
    return [];
  } catch(e) {
    showDebug('Network error: ' + e.message + '. Check if Supabase project is active.');
    return [];
  }
}

// ─── FETCH SINGLE LAPTOP ──────────────────────────────────────────────────────
async function fetchLaptop(id) {
  try {
    const sb = getSB();
    if (sb) {
      const { data, error } = await sb.from('laptops').select('*').eq('id', id);
      if (!error && Array.isArray(data) && data.length) return data[0];
    }
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/laptops?id=eq.${id}&select=*`,
      { headers: { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) && data.length ? data[0] : null;
  } catch(e) { return null; }
}

// ─── UTILS ────────────────────────────────────────────────────────────────────
function formatPrice(p) {
  return '₹' + parseInt(p || 0).toLocaleString('en-IN');
}

function getWhatsAppLink(msg) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg || 'Hello! I am interested in a refurbished laptop.')}`;
}

function showToast(message, type='') {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = message;
  t.style.borderLeftColor = type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : 'var(--accent)';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

// Parse all image URLs — stored as pipe-separated string
// e.g. "https://...1.jpg|https://...2.jpg|https://...3.jpg"
// Also handles newlines or spaces in case of old data
function getAllImageUrls(laptop) {
  const raw = (laptop.image_url || '').trim();
  if (!raw) return [];
  // Extract ALL valid http URLs regardless of separator used
  const matches = raw.match(/https?:\/\/[^\s|,;]+/g) || [];
  return [...new Set(matches)]; // deduplicate
}

function getImageUrl(laptop) {
  return getAllImageUrls(laptop)[0] || '';
}

// ─── PRODUCT CARD ─────────────────────────────────────────────────────────────
function renderProductCard(l) {
  const save = (l.old_price > l.price && l.old_price > 0)
    ? Math.round(((l.old_price - l.price) / l.old_price) * 100) : 0;
  const base = window.location.pathname.includes('/pages/') ? '' : 'pages/';
  const src  = getImageUrl(l);
  const proc = (l.processor || '').split(' ').slice(0, 3).join(' ');

  return `
  <div class="product-card" onclick="window.location.href='${base}product-detail.html?id=${l.id}'">
    <div class="product-img">
      ${src
        ? `<img src="${src}" alt="${l.brand} ${l.model}" style="width:100%;height:100%;object-fit:cover;display:block"
             onerror="this.parentElement.innerHTML='<div class=product-img-icon>💻</div>'">`
        : `<div class="product-img-icon">💻</div>`}
      <span class="product-badge">${l.brand}</span>
      <span class="product-grade">Grade ${l.grade}</span>
      ${save > 0 ? `<span style="position:absolute;bottom:.6rem;right:.6rem;background:#f59e0b;color:#fff;font-size:.66rem;font-weight:700;padding:.2rem .55rem;border-radius:50px">Save ${save}%</span>` : ''}
    </div>
    <div class="product-info">
      <p class="product-brand">${l.brand}</p>
      <h3 class="product-name">${l.model}</h3>
      <div class="product-specs">
        ${proc    ? `<span class="spec-chip">⚡ ${proc}</span>`   : ''}
        ${l.ram   ? `<span class="spec-chip">🧠 ${l.ram}</span>`  : ''}
        ${l.storage ? `<span class="spec-chip">💾 ${l.storage}</span>` : ''}
        ${l.screen  ? `<span class="spec-chip">🖥 ${l.screen}</span>`  : ''}
      </div>
      <div class="product-footer">
        <div>
          <span class="product-price-old">${formatPrice(l.old_price)}</span>
          <span class="product-price">${formatPrice(l.price)}</span>
        </div>
        <button class="btn btn-primary btn-sm"
          onclick="event.stopPropagation();window.location.href='${base}product-detail.html?id=${l.id}'">
          View Details
        </button>
      </div>
    </div>
  </div>`;
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
async function initHomePage() {
  const grid = document.getElementById('featuredGrid');
  if (!grid) return;

  grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--gray-400)">⏳ Loading laptops...</div>`;
  const laptops = await fetchLaptops();

  if (!laptops.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--gray-400)">No laptops found.</div>`;
    return;
  }
  grid.innerHTML = laptops.slice(0, 6).map(renderProductCard).join('');
  observeElements();
}

// ─── PRODUCTS PAGE ────────────────────────────────────────────────────────────
async function initProductsPage() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--gray-400)">⏳ Loading laptops...</div>`;

  const allLaptops = await fetchLaptops();

  const countEl = document.getElementById('resultsCount');
  console.log('[initProductsPage] loaded', allLaptops.length, 'laptops');
  if (countEl) countEl.textContent = allLaptops.length
    ? `Showing ${allLaptops.length} laptop${allLaptops.length !== 1 ? 's' : ''}`
    : 'Showing all laptops';
  if (!allLaptops.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;color:#666">
      <p style="font-size:2rem;margin-bottom:.5rem">📦</p>
      <h3 style="margin-bottom:.5rem">No laptops found</h3>
      <p style="font-size:.9rem;color:#999">Could not load laptops. Please check your Supabase connection or add laptops via Admin panel.</p>
    </div>`;
    return;
  }

  // Pre-fill search from URL
  const urlSearch = new URLSearchParams(window.location.search).get('search') || '';
  const searchInput = document.querySelector('.search-input');
  if (urlSearch && searchInput) searchInput.value = urlSearch;

  function applyFilters() {
    const brand  = (document.getElementById('filterBrand')?.value || '').trim();
    const ram    = (document.getElementById('filterRAM')?.value || '').trim();
    const price  = (document.getElementById('filterPrice')?.value || '').trim();
    const proc   = (document.getElementById('filterProcessor')?.value || '').toLowerCase().trim();
    const search = (searchInput?.value || urlSearch).toLowerCase().trim();

    const filtered = allLaptops.filter(l => {
      // Brand filter — exact match
      if (brand && (l.brand || '').trim() !== brand) return false;

      // RAM filter — exact match
      if (ram && (l.ram || '').trim() !== ram) return false;

      // Processor filter — partial match, case-insensitive
      if (proc && !(l.processor || '').toLowerCase().includes(proc)) return false;

      // Price filter
      const p = parseInt(l.price) || 0;
      if (price === 'under20' && p >= 20000) return false;
      if (price === '20-35'   && (p < 20000 || p > 35000)) return false;
      if (price === '35-50'   && (p < 35000 || p > 50000)) return false;
      if (price === 'over50'  && p <= 50000) return false;

      // Search — matches brand, model, or processor
      if (search) {
        const haystack = `${l.brand} ${l.model} ${l.processor}`.toLowerCase();
        if (!haystack.includes(search)) return false;
      }

      return true;
    });

    if (countEl) countEl.textContent = `Showing ${filtered.length} laptop${filtered.length !== 1 ? 's' : ''}`;

    grid.innerHTML = filtered.length
      ? filtered.map(renderProductCard).join('')
      : `<div class="no-results">
           <p style="font-size:2rem;margin-bottom:.5rem">🔍</p>
           <h3>No laptops found</h3>
           <p>Try adjusting your filters or search term</p>
         </div>`;
    observeElements();
  }

  // Attach filter listeners
  ['filterBrand', 'filterRAM', 'filterPrice', 'filterProcessor'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', applyFilters);
  });
  searchInput?.addEventListener('input', applyFilters);

  // Initial render
  applyFilters();
}

// ─── DETAIL PAGE ──────────────────────────────────────────────────────────────
async function initDetailPage() {
  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) { window.location.href = '../products.html'; return; }

  const laptop = await fetchLaptop(id);
  if (!laptop) { window.location.href = '../products.html'; return; }

  // Breadcrumb
  const db = document.getElementById('detailBrand'); if (db) db.textContent = laptop.brand;
  const dm = document.getElementById('detailModel'); if (dm) dm.textContent = laptop.model;

  // Grade badge
  const gradeEl = document.getElementById('gradeLabel');
  if (gradeEl) {
    gradeEl.textContent = `✅ Grade ${laptop.grade} – ${laptop.condition || 'Good'}`;
    if (laptop.grade === 'B') gradeEl.style.cssText += ';background:rgba(245,158,11,.1);border-color:rgba(245,158,11,.3);color:#d97706';
    if (laptop.grade === 'C') gradeEl.style.cssText += ';background:rgba(239,68,68,.1);border-color:rgba(239,68,68,.3);color:#dc2626';
  }

  // Info
  const el = id => document.getElementById(id);
  if (el('detailBrandLabel')) el('detailBrandLabel').textContent = laptop.brand;
  if (el('detailTitle'))      el('detailTitle').textContent      = laptop.model;
  if (el('detailPrice'))      el('detailPrice').textContent      = formatPrice(laptop.price);
  if (el('detailOldPrice'))   el('detailOldPrice').textContent   = formatPrice(laptop.old_price);
  if (el('detailWarranty'))   el('detailWarranty').textContent   = laptop.warranty || '6 Months';
  const save = laptop.old_price > laptop.price
    ? Math.round(((laptop.old_price - laptop.price) / laptop.old_price) * 100) : 0;
  if (el('detailSave')) el('detailSave').textContent = save > 0 ? `Save ${save}%` : '';

  // All images — show main + thumbnails
  const allImgs = getAllImageUrls(laptop);
  const wrap    = el('mainImageWrap');
  if (wrap) {
    if (allImgs.length) {
      wrap.innerHTML = `<img id="mainImg" src="${allImgs[0]}" alt="${laptop.brand} ${laptop.model}"
        style="width:100%;height:100%;object-fit:cover;display:block;transition:opacity .2s"
        onerror="this.parentElement.innerHTML=\'<div style=font-size:7rem;display:flex;align-items:center;justify-content:center;height:100%>💻</div>\'">`;
    } else {
      wrap.innerHTML = `<div style="font-size:7rem;display:flex;align-items:center;justify-content:center;height:100%">💻</div>`;
    }
  }

  // Thumbnail row — show only if 2+ images
  const thumbRow = el('thumbRow');
  if (thumbRow) {
    if (allImgs.length >= 2) {
      thumbRow.style.display = 'flex';
      thumbRow.innerHTML = allImgs.map((url, i) => `
        <div class="thumb${i === 0 ? ' active' : ''}"
          onclick="switchMainImg(this, '${url}')"
          style="background:#f1f5f9;overflow:hidden;padding:0">
          <img src="${url}" style="width:100%;height:100%;object-fit:cover;display:block"
            onerror="this.parentElement.style.display='none'">
        </div>`).join('');
    } else {
      thumbRow.style.display = 'none';
    }
  }

  // Specs table
  const st = el('specTable');
  if (st) {
    const specs = [
      ['Brand',     laptop.brand],
      ['Model',     laptop.model],
      ['Processor', laptop.processor],
      ['RAM',       laptop.ram],
      ['Storage',   laptop.storage],
      ['Display',   laptop.screen],
      ['OS',        laptop.os || 'Windows 10'],
      ['Battery',   laptop.battery || 'Good'],
      ['Warranty',  laptop.warranty || '6 Months'],
      ['Condition', `Grade ${laptop.grade} – ${laptop.condition || 'Good'}`],
    ];
    st.innerHTML = specs
      .filter(([, v]) => v)
      .map(([k, v]) => `<div class="spec-row"><div class="spec-key">${k}</div><div class="spec-val">${v}</div></div>`)
      .join('');
  }

  // WhatsApp links
  const waMsg = `Hello! I'm interested in the ${laptop.brand} ${laptop.model} at ${formatPrice(laptop.price)}. Please share more details.`;
  document.querySelectorAll('.wa-link').forEach(a => { a.href = getWhatsAppLink(waMsg); });
  const dn = el('demoLaptopName'); if (dn) dn.textContent = `${laptop.brand} ${laptop.model}`;

  // Related laptops
  const rg = el('relatedGrid');
  if (rg) {
    try {
      const sb2 = getSB();
      let related = [];
      if (sb2) {
        const { data: rd } = await sb2.from('laptops').select('*').neq('id', id).limit(3);
        related = rd || [];
      } else {
        const res = await fetch(
          `${SUPABASE_URL}/rest/v1/laptops?id=neq.${id}&select=*&limit=3`,
          { headers: { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY } }
        );
        related = await res.json();
      }
      rg.innerHTML = Array.isArray(related) && related.length
        ? related.map(renderProductCard).join('')
        : '';
    } catch(e) { rg.innerHTML = ''; }
  }
}

// ─── SWITCH MAIN IMAGE ────────────────────────────────────────────────────────
function switchMainImg(thumbEl, url) {
  const main = document.getElementById('mainImg');
  if (main) { main.style.opacity = '0'; setTimeout(() => { main.src = url; main.style.opacity = '1'; }, 150); }
  document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
  thumbEl.classList.add('active');
}

// ─── CONTACT ──────────────────────────────────────────────────────────────────
function initContactPage() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name    = form.querySelector('[name="name"]')?.value || '';
    const phone   = form.querySelector('[name="phone"]')?.value || '';
    const message = form.querySelector('[name="message"]')?.value || '';
    const subject = form.querySelector('[name="subject"]')?.value || '';
    showToast('✅ Opening WhatsApp...', 'success');
    setTimeout(() => window.open(getWhatsAppLink(`Hello! Name: ${name}. Phone: ${phone}. Subject: ${subject}. Message: ${message}`), '_blank'), 800);
    form.reset();
  });
}

// ─── DEMO MODAL ───────────────────────────────────────────────────────────────
function openDemoModal()  { document.getElementById('demoModal')?.classList.add('open'); }
function closeDemoModal() { document.getElementById('demoModal')?.classList.remove('open'); }
function submitDemoForm() {
  const name   = document.getElementById('demoName')?.value;
  const phone  = document.getElementById('demoPhone')?.value;
  const laptop = document.getElementById('demoLaptopName')?.textContent || 'a laptop';
  if (!name || !phone) { showToast('Please enter name and phone', 'error'); return; }
  closeDemoModal();
  showToast('✅ Booking confirmed! Opening WhatsApp...', 'success');
  setTimeout(() => window.open(getWhatsAppLink(`Hello! Free Home Demo request for ${laptop}. Name: ${name}, Phone: ${phone}.`), '_blank'), 1000);
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  const update = () => navbar.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', update, { passive: true });
  update();

  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
    // Close menu when a link is tapped
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));
  }

  // Highlight active nav link
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (href === current || href.endsWith('/'+current)) a.classList.add('active');
  });
}

// ─── SEARCH ───────────────────────────────────────────────────────────────────
function initSearch() {
  document.querySelectorAll('.search-input').forEach(input => {
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && input.value.trim()) {
        const isInPages = window.location.pathname.includes('/pages/');
        const base = isInPages ? '../' : '';
        window.location.href = `${base}products.html?search=${encodeURIComponent(input.value.trim())}`;
      }
    });
  });
}

// ─── ANIMATE ON SCROLL ────────────────────────────────────────────────────────
function observeElements() {
  if (!window.IntersectionObserver) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity    = '1';
        e.target.style.transform  = 'translateY(0)';
      }
    });
  }, { threshold: 0.06 });

  document.querySelectorAll('.benefit-card,.product-card,.review-card,.trust-card').forEach((el, i) => {
    el.style.opacity    = '0';
    el.style.transform  = 'translateY(18px)';
    el.style.transition = `opacity .45s ease ${i * 0.06}s, transform .45s ease ${i * 0.06}s`;
    obs.observe(el);
  });
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initSearch();

  const p = window.location.pathname;
  if      (p.includes('products.html'))       initProductsPage();
  else if (p.includes('product-detail.html')) initDetailPage();
  else if (p.includes('contact.html'))        initContactPage();
  else if (!p.includes('admin.html') && !p.includes('about.html')) initHomePage();

  observeElements();
});
