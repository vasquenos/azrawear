/* ==========================================================
   azrawear — Uygulama çekirdeği
   yönlendirme · header · mega menü · arama · sepet · modal
   ========================================================== */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const trLower = s => String(s || '').toLocaleLowerCase('tr-TR');

  AZRA.fmt = n => {
    const v = Number(n) || 0;
    const hasDec = Math.round(v * 100) % 100 !== 0;
    return v.toLocaleString('tr-TR', { minimumFractionDigits: hasDec ? 2 : 0, maximumFractionDigits: 2 }) + ' TL';
  };

  const ICON = {
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-9.2-9.3C1.7 7.4 3.8 4 7.3 4c2 0 3.6 1.1 4.7 2.7C13.1 5.1 14.7 4 16.7 4c3.5 0 5.6 3.4 4.5 6.7C19.5 15.4 12 20 12 20z"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    truck: '<svg viewBox="0 0 24 24"><path d="M2 6h12v10H2zM14 9h4l3 3v4h-7"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
    ret: '<svg viewBox="0 0 24 24"><path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="M8 5L4 9l4 4"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10" rx="1.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
    card: '<svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="1.5"/><path d="M2.5 9.5h19M6 15h4"/></svg>',
    info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    store: '<svg viewBox="0 0 24 24"><path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6"/></svg>',
    ruler: '<svg viewBox="0 0 24 24"><path d="M3 16L16 3l5 5L8 21z"/><path d="M7 12l2 2M10 9l2 2M13 6l2 2"/></svg>'
  };

  const App = {
    $, $$, esc, trLower, ICON,
    pages: {},
    state: { route: '', gender: null },
    lenis: null,

    /* ---------------- Başlangıç ---------------- */
    init() {
      this.initScroll();
      this.initHeader();
      this.initMega();
      this.initSearch();
      this.initDrawer();
      this.initModal();
      this.initGlobalClicks();
      this.initCookie();
      this.renderFooter();
      this.renderMobileMenu();
      this.updateBadges();
      Store.on(() => { this.updateBadges(); if ($('#cartDrawer').classList.contains('is-open')) this.renderDrawer(); });
      window.addEventListener('hashchange', () => this.route());
      this.route();
    },

    /* ---------------- Yumuşak kaydırma ---------------- */
    initScroll() {
      const onScroll = () => this.onScroll();
      if (window.Lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false });
        const raf = t => { this.lenis.raf(t); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
        this.lenis.on('scroll', onScroll);
      } else {
        document.documentElement.style.scrollBehavior = 'smooth';
        window.addEventListener('scroll', onScroll, { passive: true });
      }
    },
    scrollTo(target, opts = {}) {
      if (this.lenis) this.lenis.scrollTo(target, { duration: 1.4, easing: t => 1 - Math.pow(1 - t, 4), ...opts });
      else {
        const y = typeof target === 'number' ? target : (typeof target === 'string' ? $(target) : target).getBoundingClientRect().top + scrollY + (opts.offset || 0);
        window.scrollTo({ top: y, behavior: opts.immediate ? 'auto' : 'smooth' });
      }
    },
    lockScroll(on) {
      document.body.classList.toggle('no-scroll', on);
      if (this.lenis) on ? this.lenis.stop() : this.lenis.start();
    },

    onScroll() {
      const y = window.scrollY;
      const h = $('#header');
      if (this.state.heroPage) {
        const limit = window.innerHeight - parseInt(getComputedStyle(document.documentElement).getPropertyValue('--bar-h')) - 34;
        h.classList.toggle('is-transparent', y < limit);
      }
      this.closeSearchResults();
    },

    /* ---------------- Yönlendirme ---------------- */
    parseHash() {
      const raw = location.hash.replace(/^#/, '') || '/';
      const [path, qs] = raw.split('?');
      const query = Object.fromEntries(new URLSearchParams(qs || ''));
      const parts = path.split('/').filter(Boolean);
      return { path, parts, query };
    },
    route() {
      const { path, parts, query } = this.parseHash();
      const app = $('#app');
      const ctx = { parts, query, el: app };
      this.closeAll();
      this.state.heroPage = false;
      document.body.classList.remove('is-intro');
      $('#header').classList.remove('is-transparent');

      let page = parts[0] || 'home';
      if (page === 'women' || page === 'men') { ctx.gender = page; page = 'home'; }
      if (page === 'home' && !ctx.gender) {
        ctx.intro = true;
      }
      if (ctx.gender) { Store.setGender(ctx.gender); this.state.gender = ctx.gender; }
      else this.state.gender = Store.gender;

      const fn = this.pages[page] || this.pages.notFound;
      if (this.lenis) this.lenis.scrollTo(0, { immediate: true, force: true }); else window.scrollTo(0, 0);
      app.innerHTML = '';
      this.castReset();
      try { fn.call(this, ctx); } catch (e) { console.error(e); app.innerHTML = `<div class="page container"><div class="empty"><h2>Bir hata oluştu</h2><p>${esc(e.message)}</p></div></div>`; }
      this.state.route = page;
      this.setActiveNav(page, query);
      this.updateLogoLink();
      this.observeReveal();
      document.title = this.state.title ? this.state.title + ' — azrawear' : 'azrawear';
      this.state.title = '';
      this.onScroll();
      if (this.lenis) requestAnimationFrame(() => this.lenis.resize());
    },
    go(hash) { if (location.hash === hash) this.route(); else location.hash = hash; },
    setTitle(t) { this.state.title = t; },

    setActiveNav(page, q) {
      $$('.nav__link').forEach(a => a.classList.remove('is-active'));
      const g = q.g || this.state.gender;
      if (page === 'home' || page === 'shop') {
        if (q.sort === 'new' && page === 'shop') $('[data-nav="new"]').classList.add('is-active');
        else if (q.best && page === 'shop') $('[data-nav="best"]').classList.add('is-active');
        else if (g) { const a = $(`.nav__link[data-mega="${g}"]`); if (a) a.classList.add('is-active'); }
      }
    },
    updateLogoLink() { $('#logo').setAttribute('href', '#/'); }, // logo her zaman ilk girişe (MEN / WOMAN) döner

    /* ---------------- Header ---------------- */
    initHeader() {
      // Duyuru şeridi
      const items = $$('.announce__track p'); let ai = 0;
      const show = d => { items[ai].classList.remove('is-active'); ai = (ai + d + items.length) % items.length; items[ai].classList.add('is-active'); };
      $$('[data-announce]').forEach(b => b.addEventListener('click', () => { show(+b.dataset.announce); clearInterval(this._ann); this._ann = setInterval(() => show(1), 4500); }));
      this._ann = setInterval(() => show(1), 4500);
      $('#burger').addEventListener('click', () => this.openPanel('#mobileMenu'));
    },
    updateBadges() {
      const c = Store.cartCount(), f = Store.favs().length;
      const cb = $('#cartBadge'), fb = $('#favBadge');
      cb.textContent = c; cb.classList.toggle('is-on', c > 0);
      fb.textContent = f; fb.classList.toggle('is-on', f > 0);
    },

    /* ---------------- Mega menü (hover) ---------------- */
    initMega() {
      const header = $('#header'), dim = $('#megaDim');
      let openT, closeT, current = null;
      const open = key => {
        clearTimeout(closeT);
        if (current !== key) { $('#megaInner').innerHTML = this.megaHTML(key); current = key; }
        header.classList.add('mega-open'); dim.classList.add('is-on');
        $$('.nav__link').forEach(a => a.classList.toggle('is-hover', a.dataset.mega === key));
        $$('#mega video').forEach(v => { v.play().catch(() => {}); });
      };
      const close = () => {
        clearTimeout(openT);
        header.classList.remove('mega-open'); dim.classList.remove('is-on');
        $$('.nav__link').forEach(a => a.classList.remove('is-hover'));
        $$('#mega video').forEach(v => v.pause());
      };
      this.closeMega = close;
      $$('.nav__link').forEach(a => {
        a.addEventListener('mouseenter', () => {
          clearTimeout(openT); clearTimeout(closeT);
          if (a.dataset.mega) openT = setTimeout(() => open(a.dataset.mega), header.classList.contains('mega-open') ? 0 : 90);
          else closeT = setTimeout(close, 120);
        });
      });
      header.addEventListener('mouseleave', () => { clearTimeout(openT); closeT = setTimeout(close, 160); });
      $('.header__bar .logo').addEventListener('mouseenter', () => { closeT = setTimeout(close, 160); });
      $('.tools').addEventListener('mouseenter', () => { closeT = setTimeout(close, 160); });
      $('#mega').addEventListener('mouseenter', () => clearTimeout(closeT));
      $('#mega').addEventListener('click', e => { if (e.target.closest('a')) close(); });
      dim.addEventListener('mouseenter', () => { closeT = setTimeout(close, 60); });
    },
    megaHTML(key) {
      if (key === 'guides') {
        const links = [['beden-rehberi', 'Beden Rehberi'], ['kumas-bakim', 'Kumaş & Bakım'], ['sss', 'Sıkça Sorulan Sorular'], ['kargo-teslimat', 'Kargo & Teslimat'], ['iade-degisim', 'İade & Değişim']];
        return `<div class="mega__col"><h4>Rehberler</h4><ul>${links.map(l => `<li><a href="#/page/${l[0]}">${l[1]}</a></li>`).join('')}</ul></div>
          <div class="mega__col"><h4>Yardım</h4><ul><li><a href="#/account/orders">Sipariş Takibi</a></li><li><a href="#/page/iletisim">İletişim</a></li><li><a href="#/page/hakkimizda">Hakkımızda</a></li></ul></div>
          <div class="mega__feature">
            <a class="mega__tile" href="#/page/beden-rehberi"><div class="tile-art">${AZRA.garmentSVG('leggings', '#1b1b1c')}</div><span>Doğru bedeni bul →</span></a>
            <a class="mega__tile" href="#/page/kumas-bakim"><div class="tile-art">${AZRA.garmentSVG('hoodie', '#8d9194')}</div><span>Kumaş & bakım →</span></a>
          </div>`;
      }
      const g = key;
      const cats = AZRA.categories[g];
      const cols = AZRA.menuColors[g];
      const best = AZRA.products.find(p => p.gender === g && p.best);
      return `<div class="mega__col"><h4>${AZRA.genderName[g]} · Kategoriler</h4><ul>
          <li><a class="all" href="#/shop?g=${g}">Tüm Kategoriler</a></li>
          ${cats.map(c => `<li><a href="#/shop?g=${g}&cat=${c.slug}">${c.name}</a></li>`).join('')}
        </ul></div>
        <div class="mega__col"><h4>Renklere Göre</h4><ul>
          ${cols.map(c => `<li><a href="#/shop?g=${g}&color=${c}"><span class="dot" style="background:${AZRA.colors[c].hex}"></span>${AZRA.colors[c].name}</a></li>`).join('')}
        </ul></div>
        <div class="mega__feature">
          <a class="mega__tile on-dark" href="#/shop?g=${g}&sort=new"><video src="assets/video/${g}.mp4" muted loop playsinline preload="none" poster="assets/video/${g}-poster.jpg"></video><span>Yeni sezon →</span></a>
          <a class="mega__tile" href="#/product/${best.id}"><div class="tile-art">${AZRA.productVisual(best, best.colors[0])}</div><span>Çok satan · ${esc(best.name)}</span></a>
        </div>`;
    },

    /* ---------------- Arama ---------------- */
    searchProducts(q) {
      q = trLower(q).trim(); if (!q) return [];
      const words = q.split(/\s+/);
      return AZRA.products.filter(p => {
        const hay = trLower([p.name, AZRA.catName(p.gender, p.cat), AZRA.genderName[p.gender], p.colors.map(c => AZRA.colors[c].name).join(' '), p.desc].join(' '));
        return words.every(w => hay.includes(w));
      });
    },
    initSearch() {
      const form = $('#search'), input = $('#searchInput'), box = $('#searchResults');
      box.setAttribute('data-lenis-prevent', '');
      let t;
      input.addEventListener('input', () => {
        clearTimeout(t);
        t = setTimeout(() => {
          const q = input.value.trim();
          if (!q) return this.closeSearchResults();
          const res = this.searchProducts(q);
          box.innerHTML = res.length ? res.slice(0, 5).map(p => `
            <a class="sr-item" href="#/product/${p.id}"><span class="thumb">${AZRA.productVisual(p)}</span>
              <span>${esc(p.name)}<small>${AZRA.genderName[p.gender]} · ${AZRA.catName(p.gender, p.cat)}</small></span><span>${AZRA.fmt(p.price)}</span></a>`).join('') +
            `<a class="sr-all" href="#/shop?q=${encodeURIComponent(q)}">Tüm sonuçları gör (${res.length})</a>`
            : `<p class="sr-empty">“${esc(q)}” için sonuç bulunamadı.</p>`;
          box.classList.add('is-open');
        }, 140);
      });
      input.addEventListener('focus', () => { if (input.value.trim()) box.classList.add('is-open'); });
      form.addEventListener('submit', e => {
        e.preventDefault();
        const q = input.value.trim();
        if (window.innerWidth <= 980 && !q) { input.focus(); return; }
        if (q) { this.go('#/shop?q=' + encodeURIComponent(q)); input.blur(); }
      });
      box.addEventListener('click', e => { if (e.target.closest('a')) { this.closeSearchResults(); input.value = ''; input.blur(); } });
      document.addEventListener('click', e => { if (!e.target.closest('#search')) this.closeSearchResults(); });
    },
    closeSearchResults() { const b = $('#searchResults'); if (b) b.classList.remove('is-open'); },

    /* ---------------- Paneller (sepet, mobil menü) ---------------- */
    initDrawer() {
      $('#cartBtn').addEventListener('click', () => this.openCart());
      $('#scrim').addEventListener('click', () => this.closeAll());
      $$('.drawer').forEach(d => d.setAttribute('data-lenis-prevent', ''));
      document.addEventListener('keydown', e => { if (e.key === 'Escape') { this.closeAll(); this.closeModal(); } });
    },
    openPanel(sel) {
      this.closeAll();
      $(sel).classList.add('is-open'); $('#scrim').classList.add('is-on'); this.lockScroll(true);
    },
    closeAll() {
      const wasOpen = $$('.drawer.is-open, .filters.is-open').length;
      $$('.drawer.is-open, .filters.is-open').forEach(d => d.classList.remove('is-open'));
      $('#scrim').classList.remove('is-on');
      if (wasOpen && !document.body.classList.contains('is-intro')) this.lockScroll(false);
      if (this.closeMega) this.closeMega();
    },
    openCart() { this.renderDrawer(); this.openPanel('#cartDrawer'); },
    shipBarHTML(t) {
      if (!Store.cartCount()) return '';
      const pct = Math.min(100, (1 - t.freeLeft / AZRA.shipping.freeOver) * 100);
      return `<div class="ship-bar">${t.freeLeft > 0 ? `Ücretsiz kargo için <b>${AZRA.fmt(t.freeLeft)}</b> daha ekleyin.` : 'Siparişiniz <b>ücretsiz kargo</b> kapsamında.'}<div class="track"><b style="width:${pct}%"></b></div></div>`;
    },
    lineHTML(i, opts = {}) {
      const box = i.p.box, href = `#/product/${i.p.id}?c=${i.color}`;
      return `<div class="line-item">
        ${box ? `<span class="thumb">${AZRA.productVisual(i.p, i.color)}</span>` : `<a class="thumb" href="${href}">${AZRA.productVisual(i.p, i.color)}</a>`}
        <div>
          <div class="line-item__top">${box ? `<span>${esc(i.p.name)}</span>` : `<a href="${href}">${esc(i.p.name)}</a>`}<span>${i.line ? AZRA.fmt(i.line) : 'Ücretsiz'}</span></div>
          <p class="line-item__meta">${box ? 'İçeriği sürpriz · Tek ebat' : `${AZRA.colors[i.color].name} · Beden ${i.size}`}${opts.readonly ? ' · ' + i.qty + ' adet' : ''}</p>
          ${opts.readonly ? '' : `<div class="line-item__bottom">
            ${i.p.maxQty === 1 ? '<span class="muted" style="font-size:12px">Hediye · 1 adet</span>' : `<div class="qty"><button data-qty="${i.key}" data-d="-1" aria-label="Azalt">−</button><span>${i.qty}</span><button data-qty="${i.key}" data-d="1" aria-label="Arttır">+</button></div>`}
            <button class="remove" data-remove="${i.key}">Kaldır</button></div>`}
        </div></div>`;
    },
    /* Sepet: ödemeye geçmeden önce "Yanında iyi gider" önerisi */
    upsellHTML() {
      const inCart = id => Store.cart().some(i => i.id === id);
      return `<div class="upsell"><p class="upsell__head">Yanında iyi gider</p>
        ${AZRA.extras.map(p => `<div class="upsell__item">
          <div class="upsell__img">${AZRA.productVisual(p)}</div>
          <div class="upsell__info"><b>${esc(p.name)}</b><span>Siparişine hediye. İçinde ne var? Kapıyı açınca göreceksin.</span><em>${p.price ? AZRA.fmt(p.price) : 'Ücretsiz'}</em></div>
          ${inCart(p.id) ? `<span class="upsell__in">Sepette ✓</span>` : `<button class="btn btn--sm" data-upsell="${p.id}">Ekle</button>`}
        </div>`).join('')}</div>`;
    },
    renderDrawer() {
      const lines = Store.cartLines();
      $('#drawerCount').textContent = lines.length ? `(${Store.cartCount()})` : '';
      if (!lines.length) {
        $('#drawerBody').innerHTML = `<div class="empty" style="padding:60px 0"><h2 style="font-size:20px">Sepetiniz boş</h2><p>Beğendiğiniz ürünleri sepete ekleyerek alışverişe başlayın.</p>
          <a class="btn" href="#/shop?g=${this.state.gender || 'women'}">Alışverişe başla</a></div>`;
        $('#drawerFoot').innerHTML = ''; return;
      }
      const t = Store.totals();
      $('#drawerBody').innerHTML = this.shipBarHTML(t) + lines.map(i => this.lineHTML(i)).join('') + this.upsellHTML();
      $('#drawerFoot').innerHTML = `
        ${t.discount ? `<div class="sum-row disc"><span>İndirim (${t.coupon.code})</span><span>−${AZRA.fmt(t.discount)}</span></div>` : ''}
        <div class="sum-row" style="font-size:15px;margin-bottom:4px"><span>Ara toplam</span><b style="font-weight:500">${AZRA.fmt(t.subtotal - t.discount)}</b></div>
        <p class="muted" style="font-size:12px;margin-bottom:14px">Kargo ve kupon ödeme adımında hesaplanır.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <a class="btn btn--ghost" href="#/cart">Sepete git</a><a class="btn" href="#/checkout">Ödemeye geç</a></div>`;
    },

    /* ---------------- Modal & toast ---------------- */
    initModal() {
      const m = $('#modal');
      m.setAttribute('data-lenis-prevent', '');
      m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-modal-close]')) this.closeModal(); });
    },
    modal(html, opts = {}) {
      const box = $('#modalBox');
      box.className = 'modal__box' + (opts.wide ? ' wide' : '');
      box.innerHTML = `<button class="icon-btn modal__close" data-modal-close aria-label="Kapat">${ICON.close}</button>` + html;
      $('#modal').classList.add('is-open'); this.lockScroll(true);
      return box;
    },
    closeModal() {
      const m = $('#modal'); if (!m.classList.contains('is-open')) return;
      m.classList.remove('is-open'); if (!document.body.classList.contains('is-intro')) this.lockScroll(false);
    },
    toast(msg, ms = 3200) {
      const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = msg;
      $('#toasts').appendChild(el);
      setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, ms);
    },
    sizeGuideHTML(g) {
      const s = AZRA.sizeGuide[g || 'women'];
      return `<h3>Beden Rehberi · ${AZRA.genderName[g || 'women']}</h3>
        <table class="table"><thead><tr>${s.head.map(h => `<th>${h}</th>`).join('')}</tr></thead>
        <tbody>${s.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>
        <p class="muted" style="font-size:12.5px">Ölçüler vücut ölçüsüdür. İki beden arasında kalırsanız, daha rahat bir kalıp için büyük bedeni öneririz.</p>`;
    },

    /* ---------------- Manken dağıtımı ----------------
       Her renk farklı bir mankenle çekildi. Sayfadaki kartlar ve
       hover görselleri, en az gösterilen ve yakın kartlarda
       olmayan mankeni seçer; böylece sayfada hep farklı kişiler görünür. */
    castReset() { this._cast = { main: {}, alt: {}, mains: [] }; },
    castPick(p, forced) {
      const C = this._cast || (this.castReset(), this._cast);
      const m = c => AZRA.modelOf(p, c);
      const near = c => C.mains.slice(-3).includes(m(c));          // yan kartlardaki ana mankenler
      const n = (k, c) => C[k][m(c)] || 0;
      const sMain = c => n('main', c) * 10 + n('alt', c) * 3 + (near(c) ? 30 : 0) + p.colors.indexOf(c) * 0.01;
      const sAlt = c => n('alt', c) * 10 + n('main', c) * 3 + (near(c) ? 15 : 0) + p.colors.indexOf(c) * 0.01;
      const best = (list, f) => list.slice().sort((a, b) => f(a) - f(b))[0];
      const main = forced && p.colors.includes(forced) ? forced : best(p.colors, sMain);
      const alt = best(p.colors.filter(c => m(c) !== m(main)), sAlt);
      C.mains.push(m(main));
      C.main[m(main)] = n('main', main) + 1;
      if (alt) C.alt[m(alt)] = n('alt', alt) + 1;
      return { main, alt };
    },

    /* ---------------- Ürün kartı ---------------- */
    card(p, opts = {}) {
      const { main: c, alt } = App.castPick(p, opts.color);
      const fav = Store.isFav(p.id);
      const tags = [p.isNew ? '<span class="tag">Yeni</span>' : '', p.oldPrice ? `<span class="tag tag--dark">−%${Math.round((1 - p.price / p.oldPrice) * 100)}</span>` : '', p.best && !p.isNew ? '<span class="tag">Çok satan</span>' : ''].join('');
      return `<article class="card reveal">
        <div class="card__frame">
        <a class="card__media" href="#/product/${p.id}?c=${c}" aria-label="${esc(p.name)}">
          <div class="card__tags">${tags}</div>
          <div class="art art--main ${alt ? 'has-alt' : ''}">${AZRA.productVisual(p, c)}</div>
          ${alt ? `<div class="art art--alt">${AZRA.productVisual(p, alt)}</div>` : ''}
        </a>
        <button class="icon-btn fav-btn ${fav ? 'is-on' : ''}" data-fav="${p.id}" aria-label="Favorilere ekle">${ICON.heart}</button>
        <div class="quick"><p>Hızlı ekle</p><div class="quick__sizes">
          ${p.sizes.map(s => `<button data-quick="${p.id}" data-color="${c}" data-size="${s}" ${p.soldOut.includes(s) ? 'disabled' : ''}>${s}</button>`).join('')}
        </div></div>
        </div>
        <div class="card__info">
          <a class="card__name" href="#/product/${p.id}?c=${c}">${esc(p.name)}</a>
          <span class="card__price">${p.oldPrice ? `<s>${AZRA.fmt(p.oldPrice)}</s>` : ''}${AZRA.fmt(p.price)}</span>
          <span class="card__sub">${AZRA.catName(p.gender, p.cat)}</span>
          <span class="swatches">${p.colors.map(x => `<i class="sw" style="background:${AZRA.colors[x].hex}" title="${AZRA.colors[x].name}"></i>`).join('')}</span>
        </div></article>`;
    },

    addedToCart(p, color, size) {
      this.toast(`${esc(p.name)} (${size}) sepete eklendi. <a href="#/cart">Sepeti gör</a>`);
      this.openCart();
    },

    /* ---------------- Global tıklamalar ---------------- */
    initGlobalClicks() {
      document.addEventListener('click', e => {
        const fav = e.target.closest('[data-fav]');
        if (fav) {
          e.preventDefault();
          const on = Store.toggleFav(fav.dataset.fav);
          $$(`[data-fav="${fav.dataset.fav}"]`).forEach(b => b.classList.toggle('is-on', on));
          this.toast(on ? 'Favorilere eklendi. <a href="#/favorites">Favorilerim</a>' : 'Favorilerden çıkarıldı.');
          return;
        }
        const q = e.target.closest('[data-quick]');
        if (q) {
          e.preventDefault();
          const p = AZRA.findProduct(q.dataset.quick);
          Store.addToCart(p.id, q.dataset.color, q.dataset.size, 1);
          this.addedToCart(p, q.dataset.color, q.dataset.size);
          return;
        }
        const up = e.target.closest('[data-upsell]');
        if (up) {
          const p = AZRA.findProduct(up.dataset.upsell);
          Store.addToCart(p.id, p.colors[0], p.sizes[0], 1);
          if (this.state.route === 'cart') this.route();
          this.toast(`${p.name} sepete eklendi.`);
          return;
        }
        const qt = e.target.closest('[data-qty]');
        if (qt) {
          const item = Store.cart().find(i => i.key === qt.dataset.qty);
          if (item) Store.updateQty(item.key, item.qty + Number(qt.dataset.d));
          if (this.state.route === 'cart') this.route();
          return;
        }
        const rm = e.target.closest('[data-remove]');
        if (rm) { Store.removeItem(rm.dataset.remove); if (this.state.route === 'cart') this.route(); return; }
        if (e.target.closest('[data-close]')) { this.closeAll(); return; }
        const sg = e.target.closest('[data-size-guide]');
        if (sg) { e.preventDefault(); this.modal(this.sizeGuideHTML(sg.dataset.sizeGuide)); return; }
        const a = e.target.closest('a[href^="#"]');
        if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); this.route(); }
      });
    },

    /* ---------------- Çerez ---------------- */
    initCookie() {
      const c = $('#cookie');
      if (!Store.get('cookie', null)) {
        const tryShow = () => document.body.classList.contains('is-intro') ? setTimeout(tryShow, 1200) : c.classList.add('is-on');
        setTimeout(tryShow, 2400);
      }
      $$('[data-cookie]').forEach(b => b.addEventListener('click', () => { Store.set('cookie', b.dataset.cookie); c.classList.remove('is-on'); }));
    },

    /* ---------------- Görünür olunca belirme ---------------- */
    observeReveal() {
      if (!this._io) {
        this._io = new IntersectionObserver(es => es.forEach(en => {
          if (en.isIntersecting) { en.target.classList.add('is-in'); this._io.unobserve(en.target); }
        }), { rootMargin: '0px 0px -8% 0px' });
      }
      $$('.reveal:not(.is-in)').forEach(el => this._io.observe(el));
    },

    /* ---------------- Footer ---------------- */
    renderFooter() {
      const col = (t, links) => `<div><h5>${t}</h5><ul>${links.map(l => `<li><a href="${l[0]}">${l[1]}</a></li>`).join('')}</ul></div>`;
      $('#footer').innerHTML = `
        <div class="footer__top">
          <div class="footer__brand">
            <img src="assets/logo/azrawear-black-trim.png" alt="azrawear">
            <p>Hareket için tasarlandı, her gün için üretildi. Minimal çizgiler, uzun ömürlü kumaşlar.</p>
            <div class="footer__social">
              <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/></svg></a>
              <a href="#" aria-label="TikTok"><svg viewBox="0 0 24 24"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.6 2.4 4.3 5 4.5"/></svg></a>
              <a href="#" aria-label="YouTube"><svg viewBox="0 0 24 24"><rect x="2.5" y="5.5" width="19" height="13" rx="3.5"/><path d="M10 9.5v5l4.5-2.5z"/></svg></a>
              <a href="#" aria-label="Pinterest"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M10.5 20l2-8.5M10 13.5c3.5 1.5 6.5-1 6-4.2-.5-3-4.5-4-7-2.2-1.6 1.2-1.7 3.4-.6 4.6"/></svg></a>
            </div>
          </div>
          ${col('Alışveriş', [['#/women', 'Kadın'], ['#/men', 'Erkek'], ['#/shop?sort=new', 'Yeni Gelenler'], ['#/shop?best=1', 'Çok Satanlar'], ['#/shop?sale=1', 'İndirim']])}
          ${col('Yardım', [['#/page/sss', 'Sıkça Sorulan Sorular'], ['#/page/kargo-teslimat', 'Kargo & Teslimat'], ['#/page/iade-degisim', 'İade & Değişim'], ['#/account/orders', 'Sipariş Takibi'], ['#/page/beden-rehberi', 'Beden Rehberi']])}
          ${col('Kurumsal', [['#/page/hakkimizda', 'Hakkımızda'], ['#/page/iletisim', 'İletişim'], ['#/page/kumas-bakim', 'Kumaş & Bakım'], ['#/account', 'Hesabım']])}
          ${col('Yasal', [['#/page/kvkk', 'KVKK Aydınlatma Metni'], ['#/page/gizlilik', 'Gizlilik Politikası'], ['#/page/cerez-politikasi', 'Çerez Politikası'], ['#/page/mesafeli-satis', 'Mesafeli Satış Sözleşmesi'], ['#/page/uyelik-sozlesmesi', 'Üyelik Sözleşmesi']])}
        </div>
        <div class="footer__bottom">
          <span>© ${new Date().getFullYear()} azrawear. Tüm hakları saklıdır.</span>
          <span class="payments"><span>VISA</span><span>MASTERCARD</span><span>TROY</span><span>AMEX</span></span>
          <span>256-bit SSL · 3D Secure ile güvenli ödeme</span>
        </div>`;
    },

    renderMobileMenu() {
      const mm = $('#mobileMenu');
      const draw = g => {
        mm.innerHTML = `<div class="mm">
          <div class="mm__head"><img src="assets/logo/azrawear-black-trim.png" alt="azrawear"><button class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button></div>
          <div class="mm__tabs"><button data-mm="women" class="${g === 'women' ? 'is-on' : ''}">Kadın</button><button data-mm="men" class="${g === 'men' ? 'is-on' : ''}">Erkek</button></div>
          <a href="#/${g}">${AZRA.genderName[g]} ana sayfa</a>
          <a href="#/shop?g=${g}">Tüm Kategoriler</a>
          ${AZRA.categories[g].map(c => `<a href="#/shop?g=${g}&cat=${c.slug}">${c.name}</a>`).join('')}
          <div class="sub">Renklere göre${AZRA.menuColors[g].map(c => `<a href="#/shop?g=${g}&color=${c}">${AZRA.colors[c].name}</a>`).join('')}</div>
          <div class="sub">Keşfet<a href="#/shop?g=${g}&sort=new">Yeni Gelenler</a><a href="#/shop?g=${g}&best=1">Çok Satanlar</a><a href="#/favorites">Favorilerim</a><a href="#/account">Hesabım</a><a href="#/page/beden-rehberi">Beden Rehberi</a><a href="#/page/iletisim">İletişim</a></div>
        </div>`;
        $$('[data-mm]', mm).forEach(b => b.addEventListener('click', () => draw(b.dataset.mm)));
      };
      draw(this.state.gender || Store.gender || 'women');
      mm.addEventListener('click', e => { if (e.target.closest('a')) this.closeAll(); });
    }
  };

  window.App = App;
})();
