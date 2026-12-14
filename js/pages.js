/* ==========================================================
   azrawear — Sayfalar: ana sayfa, askı, mağaza, ürün, sepet,
   favoriler, bilgi sayfaları
   ========================================================== */
(function () {
  const { $, $$, esc, ICON } = App;
  const P = App.pages;

  /* ======================= ANA SAYFA ======================= */
  const HERO_COPY = {
    men: { title: 'MEN', text: 'Antrenmandan şehre: teknik kumaşlar, net çizgiler. Erkek koleksiyonunu keşfedin.' },
    women: { title: 'WOMAN', text: 'İkinci ten hissi veren dokular, her harekete eşlik eden kalıplar. Kadın koleksiyonunu keşfedin.' }
  };

  P.home = function (ctx) {
    const g = ctx.gender;
    const intro = !!ctx.intro;
    ctx.el.innerHTML = `
      <section class="hero ${intro ? 'is-split' : 'is-expanded'}" id="hero">
        <div class="hero__brand"><img src="assets/logo/azrawear-white-trim.png" alt="azrawear"></div>
        ${['men', 'women'].map(k => `
          <div class="hero__pane ${!intro ? (k === g ? 'is-on' : 'is-off') : ''}" data-g="${k}" role="button" tabindex="${intro ? 0 : -1}" aria-label="${AZRA.genderName[k]} koleksiyonu">
            <video src="assets/video/${k}.mp4" poster="assets/video/${k}-poster.jpg" muted loop playsinline autoplay preload="auto"></video>
            <div class="hero__label"><div><strong>${k === 'men' ? 'MEN' : 'WOMAN'}</strong><small>${AZRA.genderName[k]} koleksiyonu →</small></div></div>
          </div>`).join('')}
        <div class="hero__content">
          <div>
            <p class="eyebrow" style="color:rgba(237,240,240,.75)">Yeni sezon · Kış 2026</p>
            <h1 id="heroTitle" style="margin-top:12px">${g ? HERO_COPY[g].title : ''}</h1>
            <p id="heroText">${g ? HERO_COPY[g].text : ''}</p>
            <div class="hero__ctas"><a class="btn btn--light" id="heroShop" href="#/shop?g=${g || 'women'}">Alışverişe başla</a><a class="btn btn--outline-light" id="heroNew" href="#/shop?g=${g || 'women'}&sort=new">Yeni gelenler</a></div>
          </div>
          <button class="hero__scroll" id="heroScroll"><span>Kaydır</span><i></i></button>
        </div>
      </section>
      <div id="homeRest"></div>`;

    const hero = $('#hero');
    const vids = $$('video', hero);
    vids.forEach(v => { v.muted = true; v.play().catch(() => {}); });
    $('#heroScroll').addEventListener('click', () => App.scrollTo('#rackSec', { offset: -40 }));

    if (intro) {
      document.body.classList.add('is-intro');
      App.lockScroll(true);
      $('#header').classList.add('is-transparent');
      const choose = k => {
        if (!hero.classList.contains('is-split')) return;
        Store.setGender(k); App.state.gender = k;
        $$('.hero__pane', hero).forEach(p => { p.classList.add(p.dataset.g === k ? 'is-on' : 'is-off'); p.tabIndex = -1; });
        hero.classList.remove('is-split'); hero.classList.add('is-expanded');
        setHeroCopy(k);
        history.replaceState(null, '', '#/' + k);
        App.updateLogoLink(); App.setActiveNav('home', {});
        renderRest(k);
        setTimeout(() => {
          document.body.classList.remove('is-intro');
          App.state.heroPage = true;
          App.lockScroll(false);
          App.onScroll();
        }, 420);
        setTimeout(() => { $$('.hero__pane.is-off video', hero).forEach(v => v.pause()); if (App.lenis) App.lenis.resize(); }, 1400);
      };
      $$('.hero__pane', hero).forEach(p => {
        p.addEventListener('click', () => choose(p.dataset.g));
        p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(p.dataset.g); } });
      });
    } else {
      App.state.heroPage = true;
      $$('.hero__pane.is-off video', hero).forEach(v => v.pause());
      renderRest(g);
    }

    function setHeroCopy(k) {
      $('#heroTitle').textContent = HERO_COPY[k].title;
      $('#heroText').textContent = HERO_COPY[k].text;
      $('#heroShop').href = `#/shop?g=${k}`;
      $('#heroNew').href = `#/shop?g=${k}&sort=new`;
    }
  };

  function renderRest(g) {
    const other = g === 'men' ? 'women' : 'men';
    const list = AZRA.products.filter(p => p.gender === g);
    // Renklere göre ürünler: her renk için o rengi en iyi gösteren çekim
    const COLOR_HERO = {
      women: { sari: 'w02', kirmizi: 'w03', mavi: 'w04', siyah: 'w08', pembe: 'w12' },
      men:   { beyaz: 'm01', siyah: 'm06', gri: 'm03', mavi: 'm05', kirmizi: 'm08' }
    }[g];
    const LIGHT = ['beyaz', 'sari', 'pembe'];
    const cats = AZRA.categories[g];
    $('#homeRest').innerHTML = `
      ${rackHTML(g)}
      ${featureHTML(g)}
      <section class="sec by-color">
        <h2 class="by-color__title reveal">Renklere Göre Ürünler</h2>
        <div class="by-color__row">${AZRA.menuColors[g].map(c => {
          const p = AZRA.findProduct(COLOR_HERO[c]);
          const n = list.filter(x => x.colors.includes(c)).length;
          return `<a class="color-tile reveal" href="#/shop?g=${g}&color=${c}" style="--c:${AZRA.colors[c].hex}" aria-label="${AZRA.colors[c].name} ürünler (${n})">
            <div class="color-tile__img">${p ? AZRA.productVisual(p, c) : ''}</div>
            <span class="color-tile__bar ${LIGHT.includes(c) ? 'is-light' : ''}">${AZRA.colors[c].name}</span></a>`;
        }).join('')}</div>
      </section>
      <a class="banner reveal" href="#/${other}">
        <video src="assets/video/${other}.mp4" poster="assets/video/${other}-poster.jpg" muted loop playsinline preload="none" data-autoplay></video>
        <div class="banner__txt"><div><p class="eyebrow" style="color:rgba(237,240,240,.7)">Diğer koleksiyon</p><h2 style="margin-top:12px">${other === 'men' ? 'MEN' : 'WOMAN'}</h2>
          <p>${AZRA.genderName[other]} koleksiyonundaki yeni sezon parçalarını keşfedin.</p></div><span class="btn btn--light">Keşfet</span></div>
      </a>
      <section class="sec container">
        <div class="sec__head reveal"><div><p class="eyebrow">Kategoriler</p><h2>Ne arıyorsun?</h2></div><a class="arrow-link" href="#/shop?g=${g}">Tüm kategoriler →</a></div>
        <div class="cats" style="--n:${Math.min(cats.length, 5)}">${cats.slice(0, 5).map(c => {
          const p = list.find(x => x.cat === c.slug);
          return `<a class="cat-tile reveal" href="#/shop?g=${g}&cat=${c.slug}"><div class="art">${p ? AZRA.productVisual(p, App.castPick(p).main) : ''}</div><span>${c.name}<b style="font-weight:400">→</b></span></a>`;
        }).join('')}</div>
      </section>
      <section class="container" style="padding-bottom:80px">${uspHTML()}</section>
      <section class="newsletter">
        <div><p class="eyebrow" style="color:rgba(237,240,240,.6)">Bülten</p><h2 style="margin-top:12px">İlk siparişinde %10 indirim.</h2></div>
        <div><form id="nlForm" novalidate><input type="email" id="nlEmail" placeholder="E-posta adresiniz" aria-label="E-posta adresi"><button type="submit">Abone ol →</button></form>
          <small id="nlMsg">Abone olarak <a class="link" href="#/page/kvkk">KVKK Aydınlatma Metni</a>'ni okuduğumu kabul ediyorum.</small></div>
      </section>`;
    initRack(g);
    const v = $('[data-autoplay]');
    if (v) new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? v.play().catch(() => {}) : v.pause())).observe(v);
    $('#nlForm').addEventListener('submit', e => {
      e.preventDefault();
      const em = $('#nlEmail').value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { $('#nlMsg').textContent = 'Lütfen geçerli bir e-posta adresi girin.'; return; }
      Store.subscribe(em); $('#nlEmail').value = '';
      $('#nlMsg').textContent = 'Teşekkürler! Kupon kodunuz: HOSGELDIN10 (üye girişi ile geçerlidir).';
    });
    App.observeReveal();
    if (App.lenis) setTimeout(() => App.lenis.resize(), 50);
  }

  function uspHTML() {
    return `<div class="usp reveal">
      <div>${ICON.truck}<div><h4>Ücretsiz kargo</h4><p>${AZRA.fmt(AZRA.shipping.freeOver)} ve üzeri siparişlerde.</p></div></div>
      <div>${ICON.ret}<div><h4>30 gün ücretsiz iade</h4><p>Mağazadan veya kargoyla kolay iade.</p></div></div>
      <div>${ICON.lock}<div><h4>Güvenli ödeme</h4><p>3D Secure ve 256-bit SSL koruması.</p></div></div>
      <div>${ICON.card}<div><h4>Taksit seçenekleri</h4><p>Tüm kartlara 3 taksit vade farksız.</p></div></div>
    </div>`;
  }

  /* ======================= KIYAFET ASKISI ======================= */
  /* Askı ile Renklere göre ürünler arasındaki tam genişlik kampanya görseli */
  function featureHTML(g) {
    const F = {
      women: { title: 'Seamless™', sub: 'Dikişsiz. Esnek. İkinci ten gibi.', alt: 'Sarı ve pembe azrawear seamless takımlar' },
      men:   { title: 'Performance', sub: 'Antrenmanda da, sokakta da.', alt: 'Gri tişört ve mavi rüzgarlık giyen erkek modeller' }
    }[g];
    return `<a class="feature reveal" href="#/shop?g=${g}">
      <picture>
        <source media="(max-width: 760px)" srcset="assets/banner/${g}-sm.webp">
        <img src="assets/banner/${g}.webp" alt="${F.alt}" loading="lazy" decoding="async">
      </picture>
      <div class="feature__txt"><h2>${F.title}</h2><p>${F.sub}</p><span class="feature__btn">Keşfet</span></div>
    </a>`;
  }
  function rackEntries(g) {
    const R = window.AZRA_RACK || {};
    return (R[g] || R.all || []).map(e => ({ ...e, p: AZRA.findProduct(e.product) })).filter(e => e.p)
      .map(e => ({ ...e, color: e.p.colors.includes(e.color) ? e.color : e.p.colors[0] }));
  }
  function rackHTML(g) {
    const items = rackEntries(g);
    return `<section class="rack-sec" id="rackSec">
      <div class="container rack-sec__head reveal">
        <div><p class="eyebrow">Askıdan seç · ${AZRA.genderName[g]}</p><h2>Yeni sezon askıda. Bir parçanın üzerine gel, sana dönsün.</h2></div>
        <p>İmleci kıyafetlerin üzerinde gezdirin; beğendiğiniz parçaya tıklayarak ürün sayfasına geçin.</p>
      </div>
      <div class="rack-sec__inner" data-lenis-prevent-touch>
        <div class="rack" id="rack">
          <div class="rail" aria-hidden="true">
            <i class="rail__drop rail__drop--l"></i><i class="rail__drop rail__drop--r"></i>
            <div class="rail__tube"><b class="rail__cap rail__cap--l"></b><b class="rail__cap rail__cap--r"></b></div>
          </div>
          <div class="rack__items" id="rackItems">
            ${items.map((e, i) => {
              const bottom = AZRA.isBottom(e.p.type);
              const front = e.image ? `<img src="${esc(e.image)}" alt="${esc(e.p.name)}" draggable="false">` : AZRA.garmentSVG(e.p.type, AZRA.colors[e.color].hex);
              const garment = e.side
                ? `<div class="front-img">${front}</div><img class="side-img" src="${esc(e.side)}" alt="">`
                : front;
              // Ön + yan görseli olan gerçek kıyafet: yandan durur, üzerine gelince önüne döner
              if (e.image && e.side && e.sw) return `<a class="rack__item is-pair" href="#/product/${e.p.id}?c=${e.color}" style="--i:${i};--fw:${e.w};--sw:${e.sw}" data-idx="${i}" aria-label="${esc(e.p.name)}">
                <div class="rack__swing"><div class="rack__pair"><img class="pair-side" src="${esc(e.side)}" alt="" draggable="false"><img class="pair-front" src="${esc(e.image)}" alt="${esc(e.p.name)}" draggable="false"></div></div></a>`;
              // Askıda klasöründen gelen gerçek görseller kendi askısıyla gelir
              if (e.image && e.w) return `<a class="rack__item is-real ${e.side ? 'has-side' : ''}" href="#/product/${e.p.id}?c=${e.color}" style="--i:${i};--gw:${e.w}" data-idx="${i}" aria-label="${esc(e.p.name)}">
                <div class="rack__swing"><div class="rack__turn"><div class="rack__garment">${garment}</div></div></div></a>`;
              return `<a class="rack__item ${bottom ? 'is-bottom' : ''} ${e.side ? 'has-side' : ''}" href="#/product/${e.p.id}?c=${e.color}" style="--i:${i}" data-idx="${i}" aria-label="${esc(e.p.name)}">
                <div class="rack__swing"><div class="rack__turn">${AZRA.hangerSVG(bottom)}<div class="rack__garment">${garment}</div></div></div></a>`;
            }).join('')}
          </div>
        </div>
      </div>
      <div class="rack__caption is-empty" id="rackCaption"><div><h3></h3><p></p></div></div>
      <p class="rack__hint" style="text-align:center" id="rackHint">← Kıyafetlerin üzerinde gezinin →</p>
    </section>`;
  }
  function initRack(g) {
    const wrap = $('#rackItems'); if (!wrap) return;
    const items = $$('.rack__item', wrap);
    const entries = rackEntries(g);
    const cap = $('#rackCaption'), hint = $('#rackHint');
    const touch = matchMedia('(hover: none)').matches;
    let cur = -1;
    const spread = idx => {
      const it = items[idx] || items[0];
      if (it && it.classList.contains('is-pair')) return 0;   // genişlik animasyonu yer açar
      const w = it ? it.offsetWidth : 190;
      return Math.round(w * (it && it.classList.contains('is-real') ? 0.3 : 0.34));
    };
    const activate = idx => {
      if (idx === cur) return;
      cur = idx; const s = spread(idx);
      items.forEach((it, j) => {
        it.classList.toggle('is-hover', j === idx);
        it.style.setProperty('--shift', idx < 0 || j === idx ? '0px' : (j < idx ? -s : s) + 'px');
      });
      if (idx < 0) { cap.classList.add('is-empty'); hint.style.opacity = 1; return; }
      const e = entries[idx];
      $('h3', cap).textContent = e.p.name;
      $('p', cap).innerHTML = `${AZRA.colors[e.color].name} · ${AZRA.fmt(e.p.price)} · <span style="text-decoration:underline;text-underline-offset:3px">Ürünü incele</span>`;
      cap.classList.remove('is-empty'); hint.style.opacity = 0;
    };
    items.forEach((it, i) => {
      it.addEventListener('mouseenter', () => activate(i));
      it.addEventListener('focus', () => activate(i));
      it.addEventListener('click', ev => { if (touch && cur !== i) { ev.preventDefault(); activate(i); } });
    });
    wrap.addEventListener('mouseleave', () => activate(-1));
  }

  /* ======================= MAĞAZA / LİSTE ======================= */
  P.shop = function (ctx) {
    const q = ctx.query;
    const g = q.g || (q.q || q.sale || q.best || q.sort ? q.g : App.state.gender) || '';
    let list = AZRA.products.slice();
    if (g) list = list.filter(p => p.gender === g);
    if (q.cat) list = list.filter(p => p.cat === q.cat);
    if (q.color) list = list.filter(p => p.colors.includes(q.color));
    if (q.size) list = list.filter(p => p.sizes.includes(q.size) && !p.soldOut.includes(q.size));
    if (q.best) list = list.filter(p => p.best);
    if (q.sale) list = list.filter(p => p.oldPrice);
    if (q.min) list = list.filter(p => p.price >= +q.min);
    if (q.max) list = list.filter(p => p.price <= +q.max);
    if (q.q) { const ids = App.searchProducts(q.q).map(p => p.id); list = list.filter(p => ids.includes(p.id)); }
    const sort = q.sort || 'rec';
    if (sort === 'new') list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    if (sort === 'asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'best') list.sort((a, b) => (b.best ? 1 : 0) - (a.best ? 1 : 0) || b.reviews - a.reviews);

    const link = patch => {
      const n = { ...q, ...patch };
      Object.keys(n).forEach(k => (n[k] === '' || n[k] == null) && delete n[k]);
      return '#/shop?' + new URLSearchParams(n).toString();
    };
    const catName = g && q.cat ? AZRA.catName(g, q.cat) : '';
    let title = q.q ? `“${esc(q.q)}” için sonuçlar` : catName || (q.best ? 'Çok Satanlar' : q.sale ? 'İndirim' : sort === 'new' && !q.cat ? 'Yeni Gelenler' : 'Tüm Kategoriler');
    if (q.color && !q.q) title = `${catName || 'Tüm ürünler'} · ${AZRA.colors[q.color].name}`;
    App.setTitle(title.replace(/<[^>]+>|“|”/g, ''));
    const genders = g ? [g] : ['women', 'men'];
    const catList = g ? AZRA.categories[g] : [];
    const colorList = g ? AZRA.menuColors[g] : Object.keys(AZRA.colors);
    const sizes = g === 'men' ? ['S', 'M', 'L', 'XL', 'XXL'] : g === 'women' ? ['XS', 'S', 'M', 'L', 'XL'] : ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    const active = [];
    if (q.cat) active.push(['cat', catName]);
    if (q.color) active.push(['color', AZRA.colors[q.color].name]);
    if (q.size) active.push(['size', 'Beden ' + q.size]);
    if (q.min || q.max) active.push(['price', `${q.min || 0} – ${q.max || '∞'} TL`]);
    if (q.best) active.push(['best', 'Çok satan']);
    if (q.sale) active.push(['sale', 'İndirimli']);

    const SORTS = [['rec', 'Önerilen'], ['new', 'En yeniler'], ['best', 'Çok satanlar'], ['asc', 'Fiyat: düşükten yükseğe'], ['desc', 'Fiyat: yüksekten düşüğe']];
    const chev = '<svg class="chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
    const dd = (label, n, body, cls = '') => `<div class="dd ${cls}"><button type="button" class="dd__btn" aria-expanded="false">${label}${n ? ` <span class="dd__n">(${n})</span>` : ''}${chev}</button><div class="dd__panel">${body}</div></div>`;

    ctx.el.innerHTML = `<div class="page container">
      <nav class="crumbs"><a href="#/${g || ''}">Ana sayfa</a>/${g ? `<a href="#/shop?g=${g}">${AZRA.genderName[g]}</a>/` : ''}<span>${title}</span></nav>
      <h1 class="page-title">${title}</h1>
      <div class="fbar" id="fbar">
        <div class="fbar__left">
          <span class="fbar__label">Filtrele:</span>
          ${dd('Cinsiyet', 0, `<a href="${link({ g: 'women', cat: '', color: '', size: '' })}" class="${g === 'women' ? 'is-on' : ''}">Kadın</a>
            <a href="${link({ g: 'men', cat: '', color: '', size: '' })}" class="${g === 'men' ? 'is-on' : ''}">Erkek</a>`)}
          ${g ? dd('Kategori', q.cat ? 1 : 0, `<a href="${link({ cat: '' })}" class="${!q.cat ? 'is-on' : ''}">Tüm Kategoriler</a>
            ${catList.map(c => `<a href="${link({ cat: c.slug })}" class="${q.cat === c.slug ? 'is-on' : ''}">${c.name}</a>`).join('')}`) : ''}
          ${dd('Renk', q.color ? 1 : 0, `<div class="color-opts">${colorList.map(c => `<a href="${link({ color: q.color === c ? '' : c })}" class="${q.color === c ? 'is-on' : ''}"><i class="sw" style="background:${AZRA.colors[c].hex}"></i>${AZRA.colors[c].name}</a>`).join('')}</div>`)}
          ${dd('Beden', q.size ? 1 : 0, `<div class="size-opts">${sizes.map(s => `<a href="${link({ size: q.size === s ? '' : s })}" class="${q.size === s ? 'is-on' : ''}">${s}</a>`).join('')}</div>`)}
          ${dd('Fiyat', q.min || q.max ? 1 : 0, `<form class="price-range" id="priceForm"><input class="input" name="min" type="number" min="0" placeholder="En az" value="${esc(q.min || '')}"><span>–</span><input class="input" name="max" type="number" min="0" placeholder="En çok" value="${esc(q.max || '')}"><button class="btn btn--sm" type="submit">Uygula</button></form>`, 'dd--wide')}
          ${dd('Öne çıkanlar', (q.best ? 1 : 0) + (q.sale ? 1 : 0), `<a href="${link({ best: q.best ? '' : '1' })}" class="${q.best ? 'is-on' : ''}">Çok satanlar</a>
            <a href="${link({ sale: q.sale ? '' : '1' })}" class="${q.sale ? 'is-on' : ''}">İndirimli ürünler</a>`)}
        </div>
        <div class="fbar__right">
          <span class="fbar__count">${list.length} ürün</span>
          ${dd(`<span class="fbar__label">Sırala:</span> ${SORTS.find(x => x[0] === sort)[1]}`, 0, SORTS.map(x => `<a href="${link({ sort: x[0] === 'rec' ? '' : x[0] })}" class="${sort === x[0] ? 'is-on' : ''}">${x[1]}</a>`).join(''), 'dd--right')}
        </div>
      </div>
      ${active.length ? `<div class="chips">${active.map(a => `<a class="chip" href="${link(a[0] === 'price' ? { min: '', max: '' } : { [a[0]]: '' })}">${esc(a[1])} ✕</a>`).join('')}<a class="chip" href="#/shop?${g ? 'g=' + g : ''}">Tümünü temizle</a></div>` : ''}
      ${list.length ? `<div class="grid">${list.map(p => App.card(p, { color: q.color })).join('')}</div>`
        : `<div class="empty"><h2>Sonuç bulunamadı</h2><p>Filtreleri değiştirerek tekrar deneyin.</p><a class="btn" href="#/shop?${g ? 'g=' + g : ''}">Filtreleri temizle</a></div>`}
      </div>`;

    const fbar = $('#fbar');
    const closeDD = except => $$('.dd.is-open', fbar).forEach(d => { if (d !== except) { d.classList.remove('is-open'); $('.dd__btn', d).setAttribute('aria-expanded', 'false'); } });
    fbar.addEventListener('click', e => {
      const b = e.target.closest('.dd__btn');
      if (b) { const d = b.parentElement; closeDD(d); const open = d.classList.toggle('is-open'); b.setAttribute('aria-expanded', open); }
    });
    const outside = e => { if (!document.body.contains(fbar)) return document.removeEventListener('click', outside); if (!e.target.closest('#fbar')) closeDD(); };
    document.addEventListener('click', outside);
    $('#priceForm').addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.target); App.go(link({ min: f.get('min'), max: f.get('max') })); });
  };
  P.search = ctx => { location.replace('#/shop?q=' + encodeURIComponent(ctx.query.q || '')); };

  /* ======================= ÜRÜN SAYFASI ======================= */
  P.product = function (ctx) {
    const p = AZRA.findProduct(ctx.parts[1]);
    if (!p) return P.notFound(ctx);
    Store.pushRecent(p.id);
    App.state.gender = p.gender; Store.setGender(p.gender); App.updateLogoLink();
    let color = p.colors.includes(ctx.query.c) ? ctx.query.c : p.colors[0];
    let size = null;
    App.setTitle(p.name);
    const catName = AZRA.catName(p.gender, p.cat);
    const reviews = Store.get('reviews_' + p.id, []).concat(AZRA.sampleReviews);
    const avg = (reviews.reduce((a, r) => a + r.stars, 0) / reviews.length).toFixed(1);
    const today = new Date();
    const d1 = new Date(today.getTime() + 2 * 864e5), d2 = new Date(today.getTime() + 4 * 864e5);
    const df = d => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
    const related = AZRA.products.filter(x => x.gender === p.gender && x.id !== p.id).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat)).slice(0, 8);
    const recent = Store.recent().filter(id => id !== p.id).map(AZRA.findProduct).filter(Boolean).slice(0, 4);
    const stars = n => '★★★★★'.slice(0, Math.round(n)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(n));

    ctx.el.innerHTML = `<div class="page container">
      <nav class="crumbs"><a href="#/${p.gender}">${AZRA.genderName[p.gender]}</a>/<a href="#/shop?g=${p.gender}&cat=${p.cat}">${catName}</a>/<span>${esc(p.name)}</span></nav>
      <div class="pdp">
        <div class="gallery" id="gallery"></div>
        <div class="pdp__info">
          <p class="eyebrow">${catName}${p.isNew ? ' · Yeni' : ''}</p>
          <h1 style="margin-top:10px">${esc(p.name)}</h1>
          <div class="pdp__price">${p.oldPrice ? `<s>${AZRA.fmt(p.oldPrice)}</s>` : ''}<span>${AZRA.fmt(p.price)}</span>${p.oldPrice ? `<span class="off">−%${Math.round((1 - p.price / p.oldPrice) * 100)}</span>` : ''}</div>
          <p class="pdp__inst">Peşin fiyatına 3 taksit · aylık ${AZRA.fmt(Math.round(p.price / 3 * 100) / 100)}</p>
          <a class="stars" href="#reviews" id="toReviews"><i>${stars(avg)}</i>${avg} · ${reviews.length + p.reviews} değerlendirme</a>

          <div class="pdp__block"><div class="pdp__label"><span>Renk: <b id="colorName">${AZRA.colors[color].name}</b></span></div>
            <div class="color-sel" id="colorSel">${p.colors.map(c => `<button data-c="${c}" class="${c === color ? 'is-on' : ''}" aria-label="${AZRA.colors[c].name}" title="${AZRA.colors[c].name}">${AZRA.productVisual(p, c)}</button>`).join('')}</div></div>

          <div class="pdp__block"><div class="pdp__label"><span>Beden: <b id="sizeName">Seçiniz</b></span><a href="#" class="link" data-size-guide="${p.gender}">Beden rehberi</a></div>
            <div class="size-sel" id="sizeSel">${p.sizes.map(s => `<button data-s="${s}" ${p.soldOut.includes(s) ? 'disabled title="Tükendi"' : ''}>${s}</button>`).join('')}</div>
            ${p.soldOut.length ? `<p class="muted" style="font-size:12px;margin-top:8px">Tükenen bedenler için <a href="#" class="link" id="notifyMe">gelince haber ver</a>.</p>` : ''}
          </div>

          <div class="pdp__actions">
            <button class="btn" id="addBtn">Sepete ekle</button>
            <button class="fav-big ${Store.isFav(p.id) ? 'is-on' : ''}" data-fav="${p.id}" aria-label="Favorilere ekle">${ICON.heart}</button>
          </div>
          <button class="btn btn--ghost btn--block" id="buyNow" style="margin-top:8px">Hemen al</button>

          <div class="pdp__perks">
            <div>${ICON.truck}<span>Tahmini teslimat: <b style="font-weight:500">${df(d1)} – ${df(d2)}</b></span></div>
            <div>${ICON.ret}<span>30 gün içinde ücretsiz iade ve değişim</span></div>
            <div>${ICON.store}<span>Mağazadan ücretsiz teslim alma seçeneği</span></div>
          </div>

          <div class="acc" id="acc">
            <div class="acc__item is-open"><button>Ürün açıklaması<i>+</i></button><div class="acc__body"><div><p>${esc(p.desc)}</p></div></div></div>
            <div class="acc__item"><button>Kumaş & bakım<i>+</i></button><div class="acc__body"><div><ul>
              <li>${esc(p.fabric)}</li><li>30°C'de tersten, benzer renklerle yıkayın.</li><li>Ağartıcı ve yumuşatıcı kullanmayın.</li><li>Kurutma makinesinde kurutmayın, düşük ısıda ütüleyin.</li></ul></div></div></div>
            <div class="acc__item"><button>Kalıp & beden<i>+</i></button><div class="acc__body"><div><p>Model 177 cm boyundadır ve ${p.gender === 'women' ? 'S' : 'M'} beden giymektedir. Ürün standart kalıptır; kendi bedeninizi seçmenizi öneririz. <a class="link" href="#" data-size-guide="${p.gender}">Beden rehberi</a></p></div></div></div>
            <div class="acc__item"><button>Kargo & iade<i>+</i></button><div class="acc__body"><div><p>${AZRA.fmt(AZRA.shipping.freeOver)} üzeri siparişlerde kargo ücretsizdir. Standart teslimat 2–4 iş günüdür. Ürünlerinizi teslimattan itibaren 30 gün içinde ücretsiz iade edebilirsiniz. <a class="link" href="#/page/iade-degisim">Detaylı bilgi</a></p></div></div></div>
          </div>
          <p class="muted" style="font-size:12px;margin-top:16px">Ürün kodu: AZ-${p.id.toUpperCase()}-${color.slice(0, 3).toUpperCase()}</p>
        </div>
      </div>

      <section class="sec" style="padding-bottom:40px">
        <div class="sec__head"><div><p class="eyebrow">Kombinini tamamla</p><h2>Bunları da beğenebilirsin</h2></div></div>
        <div class="strip">${related.map(x => App.card(x)).join('')}</div>
      </section>

      <section class="sec" id="reviews" style="border-top:1px solid var(--line)">
        <div class="reviews">
          <div class="reviews__sum">
            <p class="eyebrow">Değerlendirmeler</p>
            <p class="big" style="margin-top:14px">${avg}</p><p class="stars" style="margin-top:6px"><i>${stars(avg)}</i>${reviews.length + p.reviews} değerlendirme</p>
            <div class="bars">${[5, 4, 3, 2, 1].map((n, i) => { const w = [72, 19, 6, 2, 1][i]; return `<div><span style="background:none;height:auto">${n}★</span><span><b style="width:${w}%"></b></span><span style="background:none;height:auto">%${w}</span></div>`; }).join('')}</div>
            <button class="btn btn--ghost btn--block" style="margin-top:24px" id="writeReview">Değerlendirme yaz</button>
          </div>
          <div id="reviewList">${reviews.map(r => `<div class="review"><div class="review__top"><span><i>${stars(r.stars)}</i> · ${esc(r.name)}</span><span>Doğrulanmış alıcı</span></div><p>${esc(r.text)}</p></div>`).join('')}</div>
        </div>
      </section>

      ${recent.length ? `<section class="sec" style="padding-top:0"><div class="sec__head"><div><p class="eyebrow">Geçmiş</p><h2>Son baktıkların</h2></div></div><div class="grid">${recent.map(x => App.card(x)).join('')}</div></section>` : ''}
    </div>`;

    const renderGallery = () => {
      $('#gallery').classList.toggle('is-photo', !!p.photo);
      $('#gallery').innerHTML = AZRA.galleryViews(p).map(v => `<div class="gallery__item" data-view="${v}">${AZRA.productVisual(p, color, v)}</div>`).join('');
    };
    renderGallery();
    $('#gallery').addEventListener('click', e => {
      const it = e.target.closest('.gallery__item'); if (!it) return;
      const v = it.dataset.view;
      App.modal(`<div class="zoom-view">${AZRA.productVisual(p, color, p.photo ? (v === 'back' ? 'back' : 'zoom') : v)}</div>`, { wide: true });
    });
    $('#colorSel').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      color = b.dataset.c;
      $$('#colorSel button').forEach(x => x.classList.toggle('is-on', x === b));
      $('#colorName').textContent = AZRA.colors[color].name;
      history.replaceState(null, '', `#/product/${p.id}?c=${color}`);
      renderGallery();
    });
    $('#sizeSel').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      size = b.dataset.s;
      $$('#sizeSel button').forEach(x => x.classList.toggle('is-on', x === b));
      $('#sizeName').textContent = size;
    });
    const needSize = () => {
      if (size) return false;
      const s = $('#sizeSel'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake');
      $('#sizeName').textContent = 'Lütfen beden seçin'; return true;
    };
    $('#addBtn').addEventListener('click', () => { if (needSize()) return; Store.addToCart(p.id, color, size, 1); App.addedToCart(p, color, size); });
    $('#buyNow').addEventListener('click', () => { if (needSize()) return; Store.addToCart(p.id, color, size, 1); App.go('#/checkout'); });
    $('#acc').addEventListener('click', e => { const b = e.target.closest('.acc__item > button'); if (b) b.parentElement.classList.toggle('is-open'); });
    $('#toReviews').addEventListener('click', e => { e.preventDefault(); App.scrollTo('#reviews', { offset: -120 }); });
    const nm = $('#notifyMe');
    if (nm) nm.addEventListener('click', e => {
      e.preventDefault();
      const box = App.modal(`<h3>Gelince haber ver</h3><p class="muted" style="margin-bottom:18px">${esc(p.name)} için tükenen beden stoğa girdiğinde size e-posta gönderelim.</p>
        <form id="nf"><div class="field"><label>Beden</label><select class="select input">${p.soldOut.map(s => `<option>${s}</option>`).join('')}</select></div>
        <div class="field"><label>E-posta</label><input class="input" type="email" required value="${esc((Store.user() || {}).email || '')}"></div><button class="btn btn--block">Haber ver</button></form>`);
      $('#nf', box).addEventListener('submit', ev => { ev.preventDefault(); App.closeModal(); App.toast('Stok bildirimi oluşturuldu.'); });
    });
    $('#writeReview').addEventListener('click', () => {
      const u = Store.user();
      if (!u) { App.toast('Değerlendirme yazmak için <a href="#/login">giriş yapın</a>.'); return; }
      let st = 5;
      const box = App.modal(`<h3>Değerlendirme yaz</h3><p class="muted" style="margin-bottom:16px">${esc(p.name)}</p>
        <form id="rf"><div class="field"><label>Puanınız</label><div class="star-input" id="si">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" class="is-on">★</button>`).join('')}</div></div>
        <div class="field"><label>Yorumunuz</label><textarea class="input" required minlength="10" placeholder="Ürünle ilgili deneyiminizi paylaşın (en az 10 karakter)"></textarea></div>
        <button class="btn btn--block">Gönder</button></form>`);
      $('#si', box).addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; st = +b.dataset.n; $$('#si button', box).forEach(x => x.classList.toggle('is-on', +x.dataset.n <= st)); });
      $('#rf', box).addEventListener('submit', ev => {
        ev.preventDefault();
        const text = $('textarea', box).value.trim();
        const list = Store.get('reviews_' + p.id, []); list.unshift({ name: `${u.first} ${u.last.charAt(0)}.`, stars: st, text });
        Store.set('reviews_' + p.id, list); App.closeModal(); App.toast('Değerlendirmeniz için teşekkürler!'); App.route();
      });
    });
  };

  /* ======================= SEPET ======================= */
  P.cart = function (ctx) {
    App.setTitle('Sepetim');
    const lines = Store.cartLines();
    if (!lines.length) {
      ctx.el.innerHTML = `<div class="page container"><div class="empty"><h2>Sepetiniz boş</h2><p>Henüz sepetinize ürün eklemediniz.</p><a class="btn" href="#/shop?g=${App.state.gender || 'women'}">Alışverişe başla</a></div>
        ${Store.favs().length ? `<section class="sec"><div class="sec__head"><h2>Favorilerinden</h2></div><div class="grid">${Store.favs().map(AZRA.findProduct).filter(Boolean).slice(0, 4).map(p => App.card(p)).join('')}</div></section>` : ''}</div>`;
      return;
    }
    const t = Store.totals();
    ctx.el.innerHTML = `<div class="page container">
      <h1 class="page-title" style="margin-bottom:30px">Sepetim <span class="muted" style="font-size:.5em">(${Store.cartCount()} ürün)</span></h1>
      <div class="cart-page">
        <div>${App.shipBarHTML(t)}${lines.map(i => App.lineHTML(i)).join('')}${App.upsellHTML()}
          <div style="display:flex;justify-content:space-between;margin-top:24px;flex-wrap:wrap;gap:12px"><a class="arrow-link" href="#/shop?g=${App.state.gender || 'women'}">← Alışverişe devam et</a><button class="remove" id="clearCart">Sepeti boşalt</button></div>
        </div>
        <aside class="summary">${summaryHTML(t, true)}
          <a class="btn btn--block" href="#/checkout" style="margin-top:18px">Ödemeye geç</a>
          <div class="secure-note">${ICON.lock}<span>Ödemeleriniz 3D Secure ve 256-bit SSL ile korunur.</span></div>
          <div class="payments" style="margin-top:14px"><span>VISA</span><span>MASTERCARD</span><span>TROY</span><span>AMEX</span></div>
        </aside>
      </div></div>`;
    bindCoupon(ctx.el, () => App.route());
    $('#clearCart').addEventListener('click', () => { if (confirm('Sepetteki tüm ürünler kaldırılsın mı?')) { Store.clearCart(); App.route(); } });
  };

  function summaryHTML(t, withCoupon) {
    return `<h3>Sipariş özeti</h3>
      <div class="sum-row"><span>Ara toplam</span><span>${AZRA.fmt(t.subtotal)}</span></div>
      ${t.discount ? `<div class="sum-row disc"><span>İndirim (${t.coupon.code})</span><span>−${AZRA.fmt(t.discount)}</span></div>` : ''}
      <div class="sum-row"><span>Kargo${t.method ? ` · ${t.method.name}` : ''}</span><span>${t.shipping ? AZRA.fmt(t.shipping) : 'Ücretsiz'}</span></div>
      <div class="sum-row total"><span>Toplam</span><span>${AZRA.fmt(t.total)}</span></div>
      <p class="muted" style="font-size:11.5px;margin-top:4px">KDV dahildir.</p>
      ${withCoupon ? couponHTML(t) : ''}`;
  }
  function couponHTML(t) {
    if (t.coupon) return `<div class="applied"><span>Kupon: <b style="font-weight:500">${t.coupon.code}</b> uygulandı</span><button class="remove" data-coupon-remove>Kaldır</button></div>`;
    const u = Store.user();
    const mine = u ? (u.coupons || []).filter(c => !(u.usedCoupons || []).includes(c)) : [];
    return `<form class="coupon-form" data-coupon-form><input class="input" placeholder="Kupon kodu" aria-label="Kupon kodu"><button class="btn btn--ghost">Uygula</button></form>
      <p class="coupon-msg" data-coupon-msg></p>
      ${mine.length ? `<p class="muted" style="font-size:12px">Hesabınızdaki kuponlar: ${mine.map(c => `<a href="#" class="link" data-coupon-use="${c}">${c}</a>`).join(', ')}</p>` : `<p class="muted" style="font-size:12px">Kuponlarınızı <a class="link" href="#/account/coupons">hesabınızda</a> görebilirsiniz.</p>`}`;
  }
  function bindCoupon(root, after) {
    root.addEventListener('submit', e => {
      const f = e.target.closest('[data-coupon-form]'); if (!f) return;
      e.preventDefault();
      const r = Store.applyCoupon($('input', f).value);
      if (r.ok) { App.toast(r.msg); after(); }
      else { const m = $('[data-coupon-msg]', root); m.textContent = r.msg; m.className = 'coupon-msg bad'; }
    });
    root.addEventListener('click', e => {
      if (e.target.closest('[data-coupon-remove]')) { Store.removeCoupon(); after(); }
      const use = e.target.closest('[data-coupon-use]');
      if (use) { e.preventDefault(); const r = Store.applyCoupon(use.dataset.couponUse); if (r.ok) after(); else { const m = $('[data-coupon-msg]', root); m.textContent = r.msg; m.className = 'coupon-msg bad'; } }
    });
  }
  App.summaryHTML = summaryHTML;
  App.bindCoupon = bindCoupon;

  /* ======================= FAVORİLER ======================= */
  P.favorites = function (ctx) {
    App.setTitle('Favorilerim');
    const list = Store.favs().map(AZRA.findProduct).filter(Boolean);
    ctx.el.innerHTML = `<div class="page container">
      <h1 class="page-title" style="margin-bottom:30px">Favorilerim <span class="muted" style="font-size:.5em">(${list.length})</span></h1>
      ${list.length ? `<div class="grid">${list.map(p => App.card(p)).join('')}</div>` :
      `<div class="empty"><h2>Favori listeniz boş</h2><p>Beğendiğiniz ürünlerdeki kalp simgesine dokunarak buraya ekleyebilirsiniz.</p><a class="btn" href="#/shop?g=${App.state.gender || 'women'}">Ürünleri keşfet</a></div>`}
      ${!Store.user() && list.length ? `<p class="muted" style="margin-top:30px">Favorilerinizi tüm cihazlarınızda görmek için <a class="link" href="#/login">giriş yapın</a>.</p>` : ''}
    </div>`;
    ctx.el.addEventListener('click', e => { if (e.target.closest('[data-fav]')) setTimeout(() => App.route(), 50); });
  };

  /* ======================= BİLGİ SAYFALARI ======================= */
  const INFO = {
    'hakkimizda': ['Hakkımızda', `<p>azrawear; hareket eden, çalışan, üreten herkes için tasarlanmış minimal bir giyim markasıdır. Her parçayı önce bir antrenmanda, sonra bir şehir gününde test ediyoruz.</p>
      <h2>Yaklaşımımız</h2><p>Az ama iyi. Kalıcı kalıplar, dayanıklı kumaşlar ve gereksiz detaydan arındırılmış tasarımlar. Ürünlerimizin büyük kısmında geri dönüştürülmüş ve sertifikalı lifler kullanıyoruz.</p>
      <h2>Üretim</h2><p>Koleksiyonlarımız Türkiye'de, uzun soluklu çalıştığımız atölyelerde üretilir. Her üretim partisi kalite kontrolden geçer.</p>`],
    'iletisim': ['İletişim', `<p>Sorularınız için bize 7/24 yazabilirsiniz; hafta içi 09.00–18.00 arasında telefonla ulaşabilirsiniz.</p>
      <div class="box-list" style="margin:24px 0 34px"><div class="box"><h4>Müşteri hizmetleri</h4><p>0850 000 00 00<br>destek@azrawear.com</p></div><div class="box"><h4>Merkez ofis</h4><p>Maslak Mah. Büyükdere Cad. No:1<br>Sarıyer / İstanbul</p></div></div>
      <form id="contactForm" novalidate><div class="row"><div class="field"><label>Ad soyad</label><input class="input" name="name" required></div><div class="field"><label>E-posta</label><input class="input" name="email" type="email" required></div></div>
      <div class="row"><div class="field"><label>Konu</label><select class="select input" name="topic"><option>Sipariş</option><option>İade & değişim</option><option>Ürün bilgisi</option><option>Diğer</option></select></div><div class="field"><label>Sipariş no (varsa)</label><input class="input" name="order"></div></div>
      <div class="field"><label>Mesajınız</label><textarea class="input" name="msg" required></textarea></div><button class="btn">Gönder</button><p class="form-msg" id="cMsg" style="margin-top:14px"></p></form>`],
    'sss': ['Sıkça Sorulan Sorular', `<div class="acc" id="faq">${[
      ['Siparişim ne zaman kargoya verilir?', 'Hafta içi saat 14.00\'e kadar verilen siparişler aynı gün kargoya teslim edilir.'],
      ['Kargo ücreti ne kadar?', `Standart teslimat ${AZRA.fmt(99.9)}'dır. ${AZRA.fmt(AZRA.shipping.freeOver)} ve üzeri siparişlerde kargo ücretsizdir.`],
      ['İade nasıl yapılır?', 'Hesabım > Siparişlerim bölümünden iade talebi oluşturun; size iletilen kodla anlaşmalı kargoya ücretsiz teslim edin.'],
      ['Kupon kodumu nasıl kullanırım?', 'Sepet veya ödeme sayfasındaki "Kupon kodu" alanına kodu yazıp "Uygula"ya basın. Her siparişte tek kupon geçerlidir.'],
      ['Hangi ödeme yöntemlerini kabul ediyorsunuz?', 'Visa, Mastercard, Troy ve American Express kredi/banka kartları; havale/EFT ve kapıda ödeme.'],
      ['Kart bilgilerim saklanıyor mu?', 'Kart numaranızın tamamı ve güvenlik kodunuz hiçbir zaman saklanmaz. "Kartımı kaydet" seçeneğinde yalnızca son 4 hane ve son kullanma tarihi tutulur.'],
      ['Siparişimi değiştirebilir veya iptal edebilir miyim?', 'Siparişiniz "Hazırlanıyor" aşamasına geçmeden Hesabım > Siparişlerim bölümünden iptal edebilirsiniz.']
    ].map(f => `<div class="acc__item"><button>${f[0]}<i>+</i></button><div class="acc__body"><div><p>${f[1]}</p></div></div></div>`).join('')}</div>`],
    'kargo-teslimat': ['Kargo & Teslimat', `<table class="table"><thead><tr><th>Yöntem</th><th>Süre</th><th>Ücret</th></tr></thead><tbody>${AZRA.shipping.methods.map(m => `<tr><td>${m.name}</td><td>${m.eta}</td><td>${m.price ? AZRA.fmt(m.price) : 'Ücretsiz'}</td></tr>`).join('')}</tbody></table>
      <p>${AZRA.fmt(AZRA.shipping.freeOver)} ve üzeri siparişlerde standart ve hızlı teslimat ücretsizdir. Kargo takip numaranız, siparişiniz kargoya verildiğinde e-posta ve SMS ile iletilir.</p>`],
    'iade-degisim': ['İade & Değişim', `<p>Satın aldığınız ürünleri teslim tarihinden itibaren 30 gün içinde ücretsiz iade edebilir veya değiştirebilirsiniz.</p>
      <h2>Adımlar</h2><ul><li>Hesabım > Siparişlerim bölümünden iade etmek istediğiniz ürünü seçin.</li><li>Size iletilen iade kodu ile ürünü anlaşmalı kargo şubesine teslim edin.</li><li>Ürün depomuza ulaştıktan sonra 3 iş günü içinde ödemeniz kartınıza iade edilir.</li></ul>
      <h2>Koşullar</h2><p>Ürünler kullanılmamış, etiketleri sökülmemiş ve orijinal ambalajında olmalıdır. Hijyen nedeniyle bandeau ve spor sütyeni gibi ürünler, ambalajı açıldıysa iade alınamaz.</p>`],
    'beden-rehberi': ['Beden Rehberi', `${App.sizeGuideHTML('women').replace('<h3>', '<h2>').replace('</h3>', '</h2>')}${App.sizeGuideHTML('men').replace('<h3>', '<h2>').replace('</h3>', '</h2>')}
      <h2>Nasıl ölçülür?</h2><ul><li><b>Göğüs:</b> Kollar yanda, göğsün en geniş yerinden ölçün.</li><li><b>Bel:</b> Belin en ince kısmından ölçün.</li><li><b>Basen / kalça:</b> Ayaklar bitişik, kalçanın en geniş yerinden ölçün.</li></ul>`],
    'kumas-bakim': ['Kumaş & Bakım', `<p>Doğru bakım, ürünlerinizin formunu ve rengini yıllarca korur.</p>
      <h2>Teknik kumaşlar (tayt, atlet, body)</h2><ul><li>30°C'de, tersten ve hassas programda yıkayın.</li><li>Yumuşatıcı kullanmayın; elastan liflerin esnekliğini azaltır.</li><li>Asarak, doğrudan güneş almayan yerde kurutun.</li></ul>
      <h2>Pamuklu ürünler (hoodie, sweatshirt, tişört)</h2><ul><li>Koyu renkleri ayrı yıkayın.</li><li>Kurutma makinesi çekmeye neden olabilir.</li><li>Baskılı ürünleri tersten ütüleyin.</li></ul>`],
    'kvkk': ['KVKK Aydınlatma Metni', legal('6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında, veri sorumlusu sıfatıyla azrawear tarafından kişisel verileriniz; üyelik, sipariş, teslimat, müşteri hizmetleri ve (onay vermeniz halinde) kampanya iletişimi amaçlarıyla işlenmektedir.')],
    'gizlilik': ['Gizlilik Politikası', legal('Kişisel verileriniz, yalnızca hizmetlerimizi sunabilmek için gerekli olduğu ölçüde ve yasal saklama süreleri boyunca işlenir. Ödeme bilgileriniz ödeme kuruluşu tarafından işlenir; kart numaranızın tamamı sistemlerimizde saklanmaz.')],
    'cerez-politikasi': ['Çerez Politikası', legal('Sitemizde oturumunuzu ve sepetinizi hatırlamak için zorunlu çerezler; onayınız halinde ise site kullanımını analiz etmek için analitik çerezler kullanılır. Tercihlerinizi dilediğiniz zaman tarayıcı ayarlarınızdan değiştirebilirsiniz.')],
    'mesafeli-satis': ['Mesafeli Satış Sözleşmesi', legal('İşbu sözleşme, alıcının azrawear internet sitesi üzerinden elektronik ortamda siparişini verdiği ürünlerin satışı ve teslimi ile ilgili olarak 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri gereğince tarafların hak ve yükümlülüklerini düzenler.')],
    'uyelik-sozlesmesi': ['Üyelik Sözleşmesi', legal('Üye, siteye üye olurken verdiği bilgilerin doğru olduğunu, hesabının güvenliğinden kendisinin sorumlu olduğunu ve site kullanım koşullarına uyacağını kabul eder.')]
  };
  function legal(intro) {
    return `<p>${intro}</p><h2>1. Kapsam</h2><p>Bu metin, azrawear internet sitesi ve mobil uygulamalarını kullanan tüm ziyaretçi ve üyeleri kapsar.</p>
      <h2>2. Haklarınız</h2><p>Kişisel verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya silinmesini talep etme ve işlemeye itiraz etme haklarına sahipsiniz. Taleplerinizi kvkk@azrawear.com adresine iletebilirsiniz.</p>
      <h2>3. Değişiklikler</h2><p>Bu metin gerektiğinde güncellenebilir; güncel sürüm her zaman bu sayfada yayımlanır.</p>
      <p class="muted" style="font-size:12px">Not: Bu metin örnek amaçlıdır; yayına almadan önce hukuk danışmanınızla gözden geçirin.</p>`;
  }

  P.page = function (ctx) {
    const slug = ctx.parts[1];
    const pg = INFO[slug];
    if (!pg) return P.notFound(ctx);
    App.setTitle(pg[0]);
    const groups = [['hakkimizda', 'iletisim', 'sss', 'kargo-teslimat', 'iade-degisim', 'beden-rehberi', 'kumas-bakim'], ['kvkk', 'gizlilik', 'cerez-politikasi', 'mesafeli-satis', 'uyelik-sozlesmesi']];
    const group = groups.find(gp => gp.includes(slug));
    ctx.el.innerHTML = `<div class="page container"><div class="info-layout">
      <nav class="info-nav">${group.map(s => `<a href="#/page/${s}" class="${s === slug ? 'is-on' : ''}">${INFO[s][0]}</a>`).join('')}</nav>
      <article class="prose"><h1 class="page-title" style="margin-bottom:24px">${pg[0]}</h1>${pg[1]}</article></div></div>`;
    const faq = $('#faq'); if (faq) faq.addEventListener('click', e => { const b = e.target.closest('.acc__item > button'); if (b) b.parentElement.classList.toggle('is-open'); });
    const cf = $('#contactForm');
    if (cf) cf.addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(cf);
      if (!f.get('name') || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.get('email')) || String(f.get('msg')).trim().length < 10) {
        $('#cMsg').className = 'form-msg bad'; $('#cMsg').textContent = 'Lütfen ad, geçerli e-posta ve en az 10 karakterlik mesaj girin.'; return;
      }
      cf.reset(); $('#cMsg').className = 'form-msg ok'; $('#cMsg').textContent = 'Mesajınız alındı. En geç 24 saat içinde dönüş yapacağız.';
    });
  };

  P.notFound = function (ctx) {
    App.setTitle('Sayfa bulunamadı');
    ctx.el.innerHTML = `<div class="page container"><div class="empty"><p class="eyebrow">404</p><h2 style="margin-top:12px">Aradığınız sayfa bulunamadı</h2><p>Sayfa taşınmış veya kaldırılmış olabilir.</p><a class="btn" href="#/">Ana sayfaya dön</a></div></div>`;
  };
})();
