/* ==========================================================
   azrawear — Ödeme akışı (adres · kargo · ödeme) ve sipariş onayı
   DEMO: Gerçek ödeme alınmaz. Canlıya alırken iyzico, PayTR,
   Stripe vb. bir ödeme altyapısı entegre edilmelidir.
   ========================================================== */
(function () {
  const { $, $$, esc, ICON } = App;
  const P = App.pages;

  const CITIES = 'Adana,Adıyaman,Afyonkarahisar,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkari,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kilis,Kırıkkale,Kırklareli,Kırşehir,Kocaeli,Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Şanlıurfa,Siirt,Sinop,Şırnak,Sivas,Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak'.split(',');
  App.CITIES = CITIES;

  /* ---------- Doğrulama yardımcıları ---------- */
  const V = {
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    phone: v => /^0?5\d{9}$/.test(v.replace(/\D/g, '')),
    luhn(num) {
      const d = num.replace(/\D/g, ''); if (d.length < 13) return false;
      let s = 0, alt = false;
      for (let i = d.length - 1; i >= 0; i--) { let n = +d[i]; if (alt) { n *= 2; if (n > 9) n -= 9; } s += n; alt = !alt; }
      return s % 10 === 0;
    },
    brand(num) {
      const d = num.replace(/\D/g, '');
      if (/^3[47]/.test(d)) return 'AMEX';
      if (/^9792/.test(d)) return 'TROY';
      if (/^4/.test(d)) return 'VISA';
      if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(d)) return 'MASTERCARD';
      return '';
    },
    exp(v) {
      const m = v.match(/^(\d{2})\s*\/\s*(\d{2})$/); if (!m) return false;
      const mm = +m[1], yy = 2000 + +m[2]; if (mm < 1 || mm > 12) return false;
      const now = new Date(); return yy > now.getFullYear() || (yy === now.getFullYear() && mm >= now.getMonth() + 1);
    }
  };
  App.V = V;
  const fmtPhone = v => { const d = v.replace(/\D/g, '').replace(/^(?!0)/, '0').slice(0, 11); return d.replace(/^(\d{4})(\d{0,3})(\d{0,2})(\d{0,2}).*/, (m, a, b, c, e) => [a, b, c, e].filter(Boolean).join(' ')); };
  App.fmtPhone = fmtPhone;

  function setErr(field, msg) {
    const f = field.closest('.field'); if (!f) return;
    f.classList.toggle('has-error', !!msg);
    let e = $('.err', f); if (!e) { e = document.createElement('span'); e.className = 'err'; f.appendChild(e); }
    e.textContent = msg || '';
  }
  App.setErr = setErr;

  /* ---------- Adres formu (ödeme + hesap ortak) ---------- */
  App.addressFields = (a = {}) => `
    <div class="field"><label>Adres başlığı</label><input class="input" name="title" placeholder="Ev, iş…" value="${esc(a.title || '')}"></div>
    <div class="row"><div class="field"><label>Ad *</label><input class="input" name="first" value="${esc(a.first || '')}" autocomplete="given-name"></div>
      <div class="field"><label>Soyad *</label><input class="input" name="last" value="${esc(a.last || '')}" autocomplete="family-name"></div></div>
    <div class="field"><label>Cep telefonu *</label><input class="input" name="phone" inputmode="tel" placeholder="05xx xxx xx xx" value="${esc(a.phone || '')}" autocomplete="tel"></div>
    <div class="row"><div class="field"><label>İl *</label><select class="select input" name="city"><option value="">Seçiniz</option>${CITIES.map(c => `<option ${a.city === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div class="field"><label>İlçe *</label><input class="input" name="district" value="${esc(a.district || '')}"></div></div>
    <div class="field"><label>Açık adres *</label><textarea class="input" name="line" style="min-height:84px" placeholder="Mahalle, cadde, sokak, bina ve daire no">${esc(a.line || '')}</textarea></div>
    <div class="field"><label>Posta kodu</label><input class="input" name="zip" inputmode="numeric" maxlength="5" value="${esc(a.zip || '')}"></div>`;

  App.readAddress = form => {
    const f = new FormData(form); const a = {}; ['title', 'first', 'last', 'phone', 'city', 'district', 'line', 'zip'].forEach(k => a[k] = String(f.get(k) || '').trim());
    let ok = true;
    const chk = (name, cond, msg) => { const el = form.elements[name]; if (!el) return; setErr(el, cond ? '' : msg); if (!cond) ok = false; };
    chk('first', a.first.length > 1, 'Adınızı girin.');
    chk('last', a.last.length > 1, 'Soyadınızı girin.');
    chk('phone', V.phone(a.phone), 'Geçerli bir cep telefonu girin (05xx xxx xx xx).');
    chk('city', !!a.city, 'İl seçin.');
    chk('district', a.district.length > 1, 'İlçe girin.');
    chk('line', a.line.length > 9, 'Açık adresinizi en az 10 karakter olarak girin.');
    if (a.zip) chk('zip', /^\d{5}$/.test(a.zip), 'Posta kodu 5 haneli olmalı.');
    if (!a.title) a.title = 'Adresim';
    a.phone = fmtPhone(a.phone);
    return ok ? a : null;
  };
  App.bindPhone = root => $$('input[name="phone"]', root).forEach(i => i.addEventListener('input', () => { i.value = fmtPhone(i.value); }));

  /* ======================= ÖDEME ======================= */
  P.checkout = function (ctx) {
    App.setTitle('Ödeme');
    if (!Store.cartCount()) {
      ctx.el.innerHTML = `<div class="page container"><div class="empty"><h2>Sepetiniz boş</h2><p>Ödeme adımına geçmek için sepetinize ürün ekleyin.</p><a class="btn" href="#/shop?g=${App.state.gender || 'women'}">Alışverişe başla</a></div></div>`;
      return;
    }
    const u = Store.user();
    const co = App._co || (App._co = { step: 1, method: 'standart', pay: 'card', inst: 1, savedCard: null, address: null, addrId: null, billingSame: true, email: '' });
    if (u) { co.email = u.email; if (!co.addrId && u.addresses.length) co.addrId = (u.addresses.find(a => a.def) || u.addresses[0]).id; }

    ctx.el.innerHTML = `<div class="page container">
      <h1 class="page-title" style="margin-bottom:30px">Ödeme</h1>
      <div class="checkout">
        <div>
          <div class="steps" id="steps">
            <button data-step="1">1 · Adres</button><button data-step="2">2 · Kargo</button><button data-step="3">3 · Ödeme</button>
          </div>
          <div id="stepBox" class="step-box"></div>
        </div>
        <aside class="summary" id="coSummary"></aside>
      </div></div>`;

    const drawSummary = () => {
      const t = Store.totals(co.method);
      const inst = AZRA.installments.find(i => i.n === co.inst) || AZRA.installments[0];
      const codFee = co.pay === 'cod' ? 29.9 : 0;
      const grand = Math.round((t.total * (1 + (co.pay === 'card' ? inst.rate : 0)) + codFee) * 100) / 100;
      co.grand = grand; co.codFee = codFee;
      $('#coSummary').innerHTML = `<div class="mini-lines">${Store.cartLines().map(i => App.lineHTML(i, { readonly: true })).join('')}</div>
        <div style="border-top:1px solid var(--line);margin:10px 0 16px"></div>
        ${App.summaryHTML(t, true).replace('<h3>Sipariş özeti</h3>', '')}
        ${codFee ? `<div class="sum-row"><span>Kapıda ödeme hizmet bedeli</span><span>${AZRA.fmt(codFee)}</span></div>` : ''}
        ${co.pay === 'card' && inst.rate ? `<div class="sum-row"><span>Vade farkı (${inst.n} taksit)</span><span>${AZRA.fmt(grand - t.total)}</span></div>` : ''}
        ${grand !== t.total ? `<div class="sum-row total"><span>Ödenecek tutar</span><span>${AZRA.fmt(grand)}</span></div>` : ''}
        <div class="secure-note">${ICON.lock}<span>Güvenli ödeme · 256-bit SSL</span></div>`;
    };
    App.bindCoupon($('#coSummary'), () => { drawSummary(); if (co.step === 3) drawStep(); });

    const stepsUI = () => $$('#steps button').forEach(b => {
      const n = +b.dataset.step;
      b.classList.toggle('is-on', n === co.step); b.classList.toggle('is-done', n < co.step); b.disabled = n > co.step;
    });
    $('#steps').addEventListener('click', e => { const b = e.target.closest('button'); if (b && +b.dataset.step < co.step) { co.step = +b.dataset.step; drawStep(); } });

    function drawStep() {
      stepsUI(); drawSummary();
      const box = $('#stepBox');
      if (co.step === 1) step1(box); else if (co.step === 2) step2(box); else step3(box);
      App.scrollTo(0);
    }

    /* ---- 1: İletişim & adres ---- */
    function step1(box) {
      const me = Store.user();
      const addrs = me ? me.addresses : [];
      box.innerHTML = `
        ${me ? `<p class="muted" style="margin-bottom:20px">${esc(me.first)} ${esc(me.last)} olarak giriş yaptınız · ${esc(me.email)}</p>` :
        `<div class="notice">${ICON.info}<span>Hesabınız var mı? <a class="link" href="#/login?next=checkout">Giriş yapın</a> — kayıtlı adreslerinizi ve kuponlarınızı kullanın. Ya da misafir olarak devam edin.</span></div>
          <h2>İletişim</h2><div class="field"><label>E-posta *</label><input class="input" id="coEmail" type="email" value="${esc(co.email)}" autocomplete="email" placeholder="Sipariş bilgileri bu adrese gönderilir"></div>`}
        <h2 style="margin-top:10px">Teslimat adresi</h2>
        ${addrs.length ? `<div class="addr-list">${addrs.map(a => `<label class="radio-card"><input type="radio" name="addr" value="${a.id}" ${co.addrId === a.id ? 'checked' : ''}>
          <span class="rc__main"><b style="font-weight:500">${esc(a.title)}</b> · ${esc(a.first)} ${esc(a.last)}<small>${esc(a.line)}, ${esc(a.district)} / ${esc(a.city)} · ${esc(a.phone)}</small></span></label>`).join('')}
          <label class="radio-card"><input type="radio" name="addr" value="new" ${co.addrId === 'new' ? 'checked' : ''}><span class="rc__main">+ Yeni adres ekle</span></label></div>` : ''}
        <form id="addrForm" novalidate style="${addrs.length && co.addrId !== 'new' ? 'display:none' : ''}">${App.addressFields(co.address || (me ? { first: me.first, last: me.last, phone: me.phone } : {}))}
          ${me ? '<label class="check"><input type="checkbox" name="save" checked> Bu adresi hesabıma kaydet</label>' : ''}</form>
        <label class="check"><input type="checkbox" id="billSame" ${co.billingSame ? 'checked' : ''}> Fatura adresim teslimat adresimle aynı</label>
        <div id="billBox" style="${co.billingSame ? 'display:none' : ''}">
          <div class="pay-tabs" id="billType"><button type="button" data-b="ind" class="is-on">Bireysel</button><button type="button" data-b="corp">Kurumsal</button></div>
          <div id="corpFields" style="display:none"><div class="row"><div class="field"><label>Firma adı</label><input class="input" id="corpName"></div><div class="field"><label>Vergi dairesi / no</label><input class="input" id="corpTax"></div></div></div>
          <div class="field"><label>Fatura adresi</label><textarea class="input" id="billAddr" style="min-height:84px"></textarea></div>
        </div>
        <div class="step-actions"><a class="arrow-link" href="#/cart">← Sepete dön</a><button class="btn" id="next1">Kargo seçimine geç</button></div>`;
      App.bindPhone(box);
      $$('input[name="addr"]', box).forEach(r => r.addEventListener('change', () => { co.addrId = r.value; $('#addrForm').style.display = r.value === 'new' ? '' : 'none'; }));
      $('#billSame').addEventListener('change', e => { co.billingSame = e.target.checked; $('#billBox').style.display = co.billingSame ? 'none' : ''; });
      $('#billType').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#billType button').forEach(x => x.classList.toggle('is-on', x === b)); $('#corpFields').style.display = b.dataset.b === 'corp' ? '' : 'none'; co.corporate = b.dataset.b === 'corp'; });
      $('#next1').addEventListener('click', () => {
        if (!me) {
          const em = $('#coEmail'); const ok = V.email(em.value); setErr(em, ok ? '' : 'Geçerli bir e-posta adresi girin.');
          if (!ok) return; co.email = em.value.trim();
        }
        if (addrs.length && co.addrId !== 'new') {
          co.address = addrs.find(a => a.id === co.addrId);
        } else {
          const a = App.readAddress($('#addrForm')); if (!a) return;
          co.address = a;
          if (me && $('#addrForm').elements.save && $('#addrForm').elements.save.checked) {
            a.id = 'a' + Date.now().toString(36); a.def = !addrs.length;
            Store.updateUser({ addresses: [...addrs, a] }); co.addrId = a.id;
          }
        }
        if (!co.billingSame) {
          co.billing = { corporate: !!co.corporate, company: ($('#corpName') || {}).value || '', tax: ($('#corpTax') || {}).value || '', line: $('#billAddr').value.trim() };
          if (co.billing.line.length < 10) { setErr($('#billAddr'), 'Fatura adresini girin.'); return; }
        } else co.billing = null;
        co.step = 2; drawStep();
      });
    }

    /* ---- 2: Kargo ---- */
    function step2(box) {
      const t = Store.totals(co.method);
      box.innerHTML = `<h2>Teslimat yöntemi</h2>
        <p class="muted" style="margin-bottom:16px">${esc(co.address.first)} ${esc(co.address.last)} · ${esc(co.address.line)}, ${esc(co.address.district)} / ${esc(co.address.city)}</p>
        ${AZRA.shipping.methods.map(m => {
          const free = m.price === 0 || (t.subtotal - t.discount) >= AZRA.shipping.freeOver || (t.coupon && t.coupon.type === 'shipping');
          return `<label class="radio-card"><input type="radio" name="ship" value="${m.id}" ${co.method === m.id ? 'checked' : ''}>
            <span class="rc__main">${m.name}<small>${m.eta}${m.id === 'magaza' ? ' · İstanbul Nişantaşı mağazası' : ''}</small></span><span>${free ? 'Ücretsiz' : AZRA.fmt(m.price)}</span></label>`;
        }).join('')}
        <label class="check" style="margin-top:14px"><input type="checkbox" id="giftWrap" ${co.gift ? 'checked' : ''}> Hediye paketi olsun (ücretsiz) — fiyat bilgisi pakete eklenmez</label>
        <div class="field" id="giftNoteF" style="${co.gift ? '' : 'display:none'}"><label>Hediye notu</label><textarea class="input" id="giftNote" maxlength="200" style="min-height:70px">${esc(co.giftNote || '')}</textarea></div>
        <div class="field"><label>Sipariş notu (isteğe bağlı)</label><input class="input" id="orderNote" value="${esc(co.note || '')}" placeholder="Kuryeye not…"></div>
        <div class="step-actions"><button class="arrow-link" id="back2">← Adres</button><button class="btn" id="next2">Ödemeye geç</button></div>`;
      $$('input[name="ship"]', box).forEach(r => r.addEventListener('change', () => { co.method = r.value; drawSummary(); }));
      $('#giftWrap').addEventListener('change', e => { co.gift = e.target.checked; $('#giftNoteF').style.display = co.gift ? '' : 'none'; });
      $('#back2').addEventListener('click', () => { co.step = 1; drawStep(); });
      $('#next2').addEventListener('click', () => { co.giftNote = ($('#giftNote') || {}).value || ''; co.note = $('#orderNote').value; co.step = 3; drawStep(); });
    }

    /* ---- 3: Ödeme ---- */
    function step3(box) {
      const me = Store.user();
      const cards = me ? me.cards : [];
      box.innerHTML = `<h2>Ödeme</h2>
        <div class="notice">${ICON.info}<span><b style="font-weight:500">Demo mağaza:</b> gerçek ödeme alınmaz ve kart bilgileri sunucuya gönderilmez. Canlıya alırken bir ödeme altyapısı (iyzico, PayTR vb.) bağlanmalıdır.</span></div>
        <div class="pay-tabs" id="payTabs">
          <button data-p="card" class="${co.pay === 'card' ? 'is-on' : ''}">Kredi / banka kartı</button>
          <button data-p="eft" class="${co.pay === 'eft' ? 'is-on' : ''}">Havale / EFT</button>
          <button data-p="cod" class="${co.pay === 'cod' ? 'is-on' : ''}">Kapıda ödeme</button>
        </div>
        <div id="payBody"></div>
        <label class="check" style="margin-top:20px"><input type="checkbox" id="agree"> <span><a class="link" href="#/page/mesafeli-satis" target="_blank">Ön Bilgilendirme Formu</a>'nu ve <a class="link" href="#/page/mesafeli-satis" target="_blank">Mesafeli Satış Sözleşmesi</a>'ni okudum, onaylıyorum.</span></label>
        <p class="form-msg bad" id="payMsg"></p>
        <div class="step-actions"><button class="arrow-link" id="back3">← Kargo</button><button class="btn" id="placeOrder">Siparişi onayla</button></div>`;

      const body = $('#payBody');
      const drawPay = () => {
        $$('#payTabs button').forEach(b => b.classList.toggle('is-on', b.dataset.p === co.pay));
        if (co.pay === 'eft') {
          body.innerHTML = `<div class="box"><h4>Banka hesap bilgilerimiz</h4><p>azrawear Tekstil A.Ş.<br>IBAN: TR00 0000 0000 0000 0000 0000 00<br>Açıklama kısmına sipariş numaranızı yazmayı unutmayın.</p></div>
            <p class="muted" style="font-size:12.5px;margin-top:12px">Ödemeniz 24 saat içinde hesabımıza ulaşmazsa siparişiniz otomatik olarak iptal edilir.</p>`;
        } else if (co.pay === 'cod') {
          body.innerHTML = `<div class="box"><h4>Kapıda ödeme</h4><p>Siparişinizi teslim alırken nakit veya kartla ödeyebilirsiniz. Kapıda ödeme hizmet bedeli ${AZRA.fmt(29.9)}'dır.</p></div>`;
        } else {
          body.innerHTML = `
            ${cards.length ? `<div class="addr-list">${cards.map(c => `<label class="radio-card"><input type="radio" name="sc" value="${c.id}" ${co.savedCard === c.id ? 'checked' : ''}>
              <span class="rc__main">${c.brand} •••• ${c.last4}<small>${esc(c.holder)} · ${c.exp}</small></span></label>`).join('')}
              <label class="radio-card"><input type="radio" name="sc" value="" ${!co.savedCard ? 'checked' : ''}><span class="rc__main">+ Yeni kart ile öde</span></label></div>` : ''}
            <div id="savedCvv" style="${co.savedCard ? '' : 'display:none'}"><div class="field" style="max-width:200px"><label>Güvenlik kodu (CVV)</label><input class="input" id="scCvv" inputmode="numeric" maxlength="4" autocomplete="off"></div></div>
            <div class="cc-wrap" id="newCard" style="${co.savedCard ? 'display:none' : ''}">
              <form id="cardForm" novalidate autocomplete="off">
                <div class="field"><label>Kart numarası</label><input class="input" name="num" inputmode="numeric" placeholder="0000 0000 0000 0000" maxlength="19" autocomplete="cc-number"></div>
                <div class="field"><label>Kart üzerindeki isim</label><input class="input" name="holder" autocomplete="cc-name" style="text-transform:uppercase"></div>
                <div class="row"><div class="field"><label>Son kullanma (AA/YY)</label><input class="input" name="exp" inputmode="numeric" placeholder="AA/YY" maxlength="5" autocomplete="cc-exp"></div>
                  <div class="field"><label>CVV</label><input class="input" name="cvv" inputmode="numeric" placeholder="•••" maxlength="4" autocomplete="cc-csc"></div></div>
                ${me ? '<label class="check"><input type="checkbox" name="save"> Kartımı sonraki alışverişlerim için kaydet <span class="muted">(yalnızca son 4 hane saklanır)</span></label>' : ''}
              </form>
              <div class="cc" id="cc"><div class="cc__inner">
                <div class="cc__face"><div class="cc__top"><span class="cc__chip"></span><span class="cc__brand" id="ccBrand"></span></div>
                  <div class="cc__num" id="ccNum">•••• •••• •••• ••••</div>
                  <div class="cc__bottom"><span><small>Kart sahibi</small><span id="ccName">AD SOYAD</span></span><span><small>SKT</small><span id="ccExp">AA/YY</span></span></div></div>
                <div class="cc__face cc__face--back"><div class="strip-m"></div><div class="cvv" id="ccCvv">•••</div></div>
              </div></div>
            </div>
            <h2 style="font-size:16px;margin:26px 0 6px">Taksit seçenekleri</h2>
            <table class="inst-table" id="instTable"><thead><tr><th>Taksit</th><th>Aylık</th><th>Toplam</th></tr></thead><tbody></tbody></table>
            <label class="check"><input type="checkbox" checked disabled> 3D Secure ile güvenli ödeme</label>`;
          drawInst();
          const f = $('#cardForm');
          const num = f.elements.num, holder = f.elements.holder, exp = f.elements.exp, cvv = f.elements.cvv;
          num.addEventListener('input', () => {
            const d = num.value.replace(/\D/g, '').slice(0, 16);
            const br = V.brand(d);
            num.value = br === 'AMEX' ? d.slice(0, 15).replace(/^(\d{0,4})(\d{0,6})(\d{0,5}).*/, (m, a, b, c) => [a, b, c].filter(Boolean).join(' ')) : d.replace(/(\d{4})(?=\d)/g, '$1 ');
            $('#ccNum').textContent = (num.value + '•••• •••• •••• ••••'.slice(num.value.length)) || '•••• •••• •••• ••••';
            $('#ccBrand').textContent = br; cvv.maxLength = br === 'AMEX' ? 4 : 3;
          });
          holder.addEventListener('input', () => { $('#ccName').textContent = holder.value.toLocaleUpperCase('tr-TR') || 'AD SOYAD'; });
          exp.addEventListener('input', e => {
            let d = exp.value.replace(/\D/g, '').slice(0, 4);
            if (d.length >= 3 || (d.length === 2 && e.inputType !== 'deleteContentBackward')) d = d.slice(0, 2) + '/' + d.slice(2);
            exp.value = d; $('#ccExp').textContent = d || 'AA/YY';
          });
          cvv.addEventListener('input', () => { cvv.value = cvv.value.replace(/\D/g, ''); $('#ccCvv').textContent = '•'.repeat(cvv.value.length) || '•••'; });
          cvv.addEventListener('focus', () => $('#cc').classList.add('is-flip'));
          cvv.addEventListener('blur', () => $('#cc').classList.remove('is-flip'));
          $$('input[name="sc"]', body).forEach(r => r.addEventListener('change', () => {
            co.savedCard = r.value || null;
            $('#newCard').style.display = co.savedCard ? 'none' : '';
            $('#savedCvv').style.display = co.savedCard ? '' : 'none';
          }));
        }
        drawSummary();
      };
      const drawInst = () => {
        const t = Store.totals(co.method);
        $('#instTable tbody').innerHTML = AZRA.installments.map(i => {
          const total = Math.round(t.total * (1 + i.rate) * 100) / 100;
          return `<tr data-n="${i.n}" class="${co.inst === i.n ? 'is-on' : ''}"><td>${i.n === 1 ? 'Tek çekim' : i.n + ' taksit'}${!i.rate && i.n > 1 ? ' <span class="muted">· vade farksız</span>' : ''}</td><td>${AZRA.fmt(Math.round(total / i.n * 100) / 100)}</td><td>${AZRA.fmt(total)}</td></tr>`;
        }).join('');
      };
      body.addEventListener('click', e => { const tr = e.target.closest('#instTable tbody tr'); if (tr) { co.inst = +tr.dataset.n; drawInst(); drawSummary(); } });
      $('#payTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { co.pay = b.dataset.p; drawPay(); } });
      $('#back3').addEventListener('click', () => { co.step = 2; drawStep(); });
      drawPay();

      $('#placeOrder').addEventListener('click', () => {
        const msg = $('#payMsg'); msg.textContent = '';
        if (!$('#agree').checked) { msg.textContent = 'Devam etmek için sözleşmeleri onaylamanız gerekir.'; return; }
        let payment = { type: co.pay };
        if (co.pay === 'card') {
          if (co.savedCard) {
            const c = Store.user().cards.find(x => x.id === co.savedCard);
            const cv = $('#scCvv'); const ok = /^\d{3,4}$/.test(cv.value); setErr(cv, ok ? '' : 'CVV girin.'); if (!ok) return;
            payment = { type: 'card', brand: c.brand, last4: c.last4, inst: co.inst };
          } else {
            const f = $('#cardForm'); const el = f.elements; let ok = true;
            const chk = (input, cond, m) => { setErr(input, cond ? '' : m); if (!cond) ok = false; };
            const br = V.brand(el.num.value);
            chk(el.num, V.luhn(el.num.value) && !!br, 'Geçerli bir kart numarası girin.');
            chk(el.holder, el.holder.value.trim().split(/\s+/).length >= 2, 'Kart üzerindeki adı ve soyadı girin.');
            chk(el.exp, V.exp(el.exp.value), 'Geçerli bir son kullanma tarihi girin.');
            chk(el.cvv, new RegExp(br === 'AMEX' ? '^\\d{4}$' : '^\\d{3}$').test(el.cvv.value), 'CVV hatalı.');
            if (!ok) return;
            const last4 = el.num.value.replace(/\D/g, '').slice(-4);
            payment = { type: 'card', brand: br, last4, inst: co.inst };
            if (el.save && el.save.checked) {
              const me2 = Store.user();
              if (!me2.cards.some(c => c.last4 === last4 && c.exp === el.exp.value)) {
                Store.updateUser({ cards: [...me2.cards, { id: 'c' + Date.now().toString(36), brand: br, last4, exp: el.exp.value, holder: el.holder.value.trim().toLocaleUpperCase('tr-TR') }] });
              }
            }
            // Güvenlik: tam kart numarası ve CVV formdan temizlenir, hiçbir yerde saklanmaz.
            el.num.value = ''; el.cvv.value = '';
          }
        }
        const t = Store.totals(co.method);
        const btn = $('#placeOrder'); btn.disabled = true; btn.textContent = 'Ödeme işleniyor…';
        App.modal(`<div style="text-align:center;padding:30px 0"><div class="spinner"></div><h3 style="margin-top:22px">Ödemeniz işleniyor</h3><p class="muted">Lütfen sayfayı kapatmayın.</p></div>`);
        $('#modalBox .modal__close').style.display = 'none';
        setTimeout(() => {
          const order = Store.placeOrder({
            email: co.email, lines: Store.cartLines().map(i => ({ id: i.p.id, name: i.p.name, color: i.color, size: i.size, qty: i.qty, price: i.p.price })),
            address: co.address, billing: co.billing, method: t.method, subtotal: t.subtotal, discount: t.discount, couponCode: t.coupon ? t.coupon.code : null,
            shipping: t.shipping, total: co.grand, payment, gift: co.gift ? (co.giftNote || true) : false, note: co.note || ''
          });
          App._co = null;
          App.closeModal();
          App.go('#/order/' + order.no);
        }, 1600);
      });
    }

    drawStep();
  };

  /* ======================= SİPARİŞ ONAYI ======================= */
  P.order = function (ctx) {
    const o = Store.findOrder(ctx.parts[1]);
    if (!o) return P.notFound(ctx);
    App.setTitle('Siparişiniz alındı');
    const payTxt = o.payment.type === 'card' ? `${o.payment.brand} •••• ${o.payment.last4}${o.payment.inst > 1 ? ` · ${o.payment.inst} taksit` : ''}` : o.payment.type === 'eft' ? 'Havale / EFT' : 'Kapıda ödeme';
    ctx.el.innerHTML = `<div class="page container"><div class="success">
      <div class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <p class="eyebrow">Sipariş no · ${o.no}</p>
      <h1 style="margin-top:12px">Teşekkürler, siparişiniz alındı.</h1>
      <p class="muted" style="margin-top:12px">Sipariş özetiniz <b style="font-weight:500;color:var(--dark)">${esc(o.email)}</b> adresine gönderildi. Kargoya verildiğinde takip numaranızı ileteceğiz.</p>
      ${o.payment.type === 'eft' ? `<div class="notice" style="margin-top:20px;text-align:left">${ICON.info}<span>Lütfen 24 saat içinde ${AZRA.fmt(o.total)} tutarındaki ödemeyi, açıklamaya <b>${o.no}</b> yazarak TR00 0000 0000 0000 0000 0000 00 IBAN'ına gönderin.</span></div>` : ''}
      <div class="order-box">
        <div class="mini-lines">${o.lines.map(l => { const p = AZRA.findProduct(l.id); return p ? App.lineHTML({ p, color: l.color, size: l.size, qty: l.qty, line: l.price * l.qty }, { readonly: true }) : ''; }).join('')}</div>
        <div style="border-top:1px solid var(--line);margin:10px 0 12px"></div>
        <div class="sum-row"><span>Ara toplam</span><span>${AZRA.fmt(o.subtotal)}</span></div>
        ${o.discount ? `<div class="sum-row disc"><span>İndirim (${o.couponCode})</span><span>−${AZRA.fmt(o.discount)}</span></div>` : ''}
        <div class="sum-row"><span>Kargo · ${o.method.name}</span><span>${o.shipping ? AZRA.fmt(o.shipping) : 'Ücretsiz'}</span></div>
        <div class="sum-row total"><span>Toplam</span><span>${AZRA.fmt(o.total)}</span></div>
        <div class="row" style="margin-top:20px;font-size:13px;gap:20px">
          <div><p class="eyebrow" style="margin-bottom:6px">Teslimat</p><p>${esc(o.address.first)} ${esc(o.address.last)}<br>${esc(o.address.line)}<br>${esc(o.address.district)} / ${esc(o.address.city)}<br>${esc(o.address.phone)}</p></div>
          <div><p class="eyebrow" style="margin-bottom:6px">Ödeme</p><p>${payTxt}</p><p class="eyebrow" style="margin:14px 0 6px">Tahmini teslimat</p><p>${o.method.eta}</p></div>
        </div>
      </div>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        ${Store.user() ? '<a class="btn btn--ghost" href="#/account/orders">Siparişlerim</a>' : '<a class="btn btn--ghost" href="#/register">Üye ol, siparişini takip et</a>'}
        <a class="btn" href="#/${App.state.gender || 'women'}">Alışverişe devam et</a></div>
    </div></div>`;
  };
})();
