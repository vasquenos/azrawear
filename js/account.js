/* ==========================================================
   azrawear — Üyelik: giriş, kayıt, hesabım
   ========================================================== */
(function () {
  const { $, $$, esc, ICON } = App;
  const P = App.pages;
  const V = App.V;

  const pwScore = v => [v.length >= 8, /[a-zçğıöşü]/.test(v) && /[A-ZÇĞİÖŞÜ]/.test(v), /\d/.test(v), /[^A-Za-z0-9çğıöşüÇĞİÖŞÜ]/.test(v), v.length >= 12].filter(Boolean).length;
  const pwField = (name, label, auto) => `<div class="field"><label>${label}</label><div class="pw-wrap"><input class="input" type="password" name="${name}" autocomplete="${auto}"><button type="button" class="toggle" data-pw>Göster</button></div></div>`;
  function bindPw(root) {
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-pw]'); if (!b) return;
      const i = b.previousElementSibling; const show = i.type === 'password';
      i.type = show ? 'text' : 'password'; b.textContent = show ? 'Gizle' : 'Göster';
    });
  }
  const next = q => q.next ? '#/' + q.next.replace(/^#?\/?/, '') : '#/account';

  /* ======================= GİRİŞ ======================= */
  P.login = function (ctx) {
    App.setTitle('Giriş yap');
    if (Store.user()) { location.replace(next(ctx.query)); return; }
    ctx.el.innerHTML = `<div class="page container"><div class="auth">
      <div>
        <h2>Giriş yap</h2><p class="lead">Siparişlerinizi takip edin, kayıtlı adres ve kartlarınızla hızlıca ödeme yapın.</p>
        <form id="loginForm" novalidate>
          <p class="form-msg" id="lMsg"></p>
          <div class="field"><label>E-posta</label><input class="input" type="email" name="email" autocomplete="email"></div>
          ${pwField('password', 'Şifre', 'current-password')}
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px">
            <label class="check" style="margin:0"><input type="checkbox" name="remember" checked> Beni hatırla</label>
            <a href="#" class="link" id="forgot" style="font-size:12.5px">Şifremi unuttum</a></div>
          <button class="btn btn--block">Giriş yap</button>
        </form>
      </div>
      <div>
        <h2>Yeni misiniz?</h2><p class="lead">Üye olun, ayrıcalıklardan hemen yararlanın.</p>
        <ul class="perks-list"><li>İlk siparişinize özel %10 indirim kuponu (HOSGELDIN10)</li><li>Sipariş takibi ve kolay iade</li><li>Kayıtlı adres ve kartlarla tek adımda ödeme</li><li>Favori listenize her cihazdan erişim</li><li>Üyelere özel kampanyalara erken erişim</li></ul>
        <a class="btn btn--ghost btn--block" href="#/register${ctx.query.next ? '?next=' + encodeURIComponent(ctx.query.next) : ''}">Üye ol</a>
        ${ctx.query.next === 'checkout' ? '<a class="arrow-link" style="margin-top:22px" href="#/checkout">Misafir olarak devam et →</a>' : ''}
      </div></div></div>`;
    bindPw(ctx.el);
    $('#loginForm').addEventListener('submit', async e => {
      e.preventDefault();
      const f = e.target.elements; const m = $('#lMsg');
      if (!V.email(f.email.value) || !f.password.value) { m.className = 'form-msg bad'; m.textContent = 'E-posta ve şifrenizi girin.'; return; }
      const r = await Store.login(f.email.value, f.password.value, f.remember.checked);
      if (!r.ok) { m.className = 'form-msg bad'; m.textContent = r.msg; return; }
      App.toast(`Hoş geldin, ${esc(r.user.first)}.`);
      App.go(next(ctx.query));
    });
    $('#forgot').addEventListener('click', e => {
      e.preventDefault();
      const box = App.modal(`<h3>Şifremi unuttum</h3><p class="muted" style="margin-bottom:18px">Hesabınıza kayıtlı e-posta adresini girin, şifre sıfırlama bağlantısı gönderelim.</p>
        <form id="fp" novalidate><div class="field"><label>E-posta</label><input class="input" type="email" name="email"></div><button class="btn btn--block">Bağlantı gönder</button><p class="form-msg" style="margin-top:12px"></p></form>`);
      $('#fp', box).addEventListener('submit', ev => {
        ev.preventDefault(); const i = ev.target.elements.email;
        if (!V.email(i.value)) { App.setErr(i, 'Geçerli bir e-posta girin.'); return; }
        $('.form-msg', box).className = 'form-msg ok'; $('.form-msg', box).textContent = 'Bu adres kayıtlıysa, sıfırlama bağlantısı birkaç dakika içinde gelen kutunuzda olacak.';
      });
    });
  };

  /* ======================= KAYIT ======================= */
  P.register = function (ctx) {
    App.setTitle('Üye ol');
    if (Store.user()) { location.replace('#/account'); return; }
    ctx.el.innerHTML = `<div class="page container"><div class="auth">
      <div>
        <h2>Üye ol</h2><p class="lead">Birkaç bilgiyle hesabınızı oluşturun.</p>
        <form id="regForm" novalidate>
          <p class="form-msg" id="rMsg"></p>
          <div class="row"><div class="field"><label>Ad *</label><input class="input" name="first" autocomplete="given-name"></div><div class="field"><label>Soyad *</label><input class="input" name="last" autocomplete="family-name"></div></div>
          <div class="field"><label>E-posta *</label><input class="input" type="email" name="email" autocomplete="email"></div>
          <div class="field"><label>Cep telefonu *</label><input class="input" name="phone" inputmode="tel" placeholder="05xx xxx xx xx" autocomplete="tel"></div>
          ${pwField('password', 'Şifre * <span class="muted">(en az 8 karakter, harf ve rakam)</span>', 'new-password')}
          <div class="pw-meter" style="margin:-12px 0 18px"><span id="pwBar"></span></div>
          ${pwField('password2', 'Şifre tekrar *', 'new-password')}
          <div class="row"><div class="field"><label>Doğum tarihi</label><input class="input" type="date" name="birth"></div>
            <div class="field"><label>Cinsiyet</label><select class="select input" name="gender"><option value="">Belirtmek istemiyorum</option><option value="women">Kadın</option><option value="men">Erkek</option></select></div></div>
          <label class="check"><input type="checkbox" name="terms"> <span><a class="link" href="#/page/uyelik-sozlesmesi" target="_blank">Üyelik Sözleşmesi</a>'ni okudum ve kabul ediyorum. *</span></label>
          <label class="check"><input type="checkbox" name="kvkk"> <span><a class="link" href="#/page/kvkk" target="_blank">KVKK Aydınlatma Metni</a>'ni okudum. *</span></label>
          <label class="check"><input type="checkbox" name="marketing"> <span>Kampanya ve yeniliklerden e-posta ve SMS ile haberdar olmak istiyorum.</span></label>
          <button class="btn btn--block" style="margin-top:10px">Hesap oluştur</button>
        </form>
      </div>
      <div>
        <h2>Zaten üye misiniz?</h2><p class="lead">Hesabınıza giriş yaparak devam edin.</p>
        <a class="btn btn--ghost btn--block" href="#/login${ctx.query.next ? '?next=' + encodeURIComponent(ctx.query.next) : ''}">Giriş yap</a>
        <ul class="perks-list" style="margin-top:34px"><li>Üyeliğe özel %10 hoş geldin kuponu</li><li>Siparişlerinizi tek ekrandan takip edin</li><li>30 gün ücretsiz iade</li></ul>
      </div></div></div>`;
    const form = $('#regForm');
    bindPw(ctx.el); App.bindPhone(form);
    form.elements.password.addEventListener('input', e => {
      const s = pwScore(e.target.value);
      $('#pwBar').style.width = s * 20 + '%'; $('#pwBar').style.background = s < 3 ? 'var(--err)' : s < 4 ? '#b08a2e' : 'var(--ok)';
    });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const f = form.elements; let ok = true;
      const chk = (el, cond, m) => { App.setErr(el, cond ? '' : m); if (!cond) ok = false; };
      chk(f.first, f.first.value.trim().length > 1, 'Adınızı girin.');
      chk(f.last, f.last.value.trim().length > 1, 'Soyadınızı girin.');
      chk(f.email, V.email(f.email.value), 'Geçerli bir e-posta adresi girin.');
      chk(f.phone, V.phone(f.phone.value), 'Geçerli bir cep telefonu girin.');
      const pw = f.password.value;
      chk(f.password, pw.length >= 8 && /[A-Za-zçğıöşüÇĞİÖŞÜ]/.test(pw) && /\d/.test(pw), 'Şifre en az 8 karakter olmalı, harf ve rakam içermeli.');
      chk(f.password2, pw === f.password2.value && pw, 'Şifreler eşleşmiyor.');
      const m = $('#rMsg');
      if (!f.terms.checked || !f.kvkk.checked) { ok = false; m.className = 'form-msg bad'; m.textContent = 'Devam etmek için zorunlu onay kutularını işaretleyin.'; } else m.textContent = '';
      if (!ok) return;
      const r = await Store.register({ first: f.first.value, last: f.last.value, email: f.email.value, phone: App.fmtPhone(f.phone.value), password: pw, birth: f.birth.value, gender: f.gender.value, marketing: f.marketing.checked });
      if (!r.ok) { m.className = 'form-msg bad'; m.textContent = r.msg; return; }
      App.toast('Hesabınız oluşturuldu. HOSGELDIN10 kuponu hesabınıza tanımlandı.', 4500);
      App.go(ctx.query.next ? next(ctx.query) : '#/account');
    });
  };

  /* ======================= HESABIM ======================= */
  const STATUS = ['Sipariş alındı', 'Hazırlanıyor', 'Kargoda', 'Teslim edildi'];
  const orderStatus = o => {
    if (o.cancelled) return -1;
    const min = (Date.now() - o.date) / 6e4;
    return min < 3 ? 0 : min < 30 ? 1 : min < 24 * 60 ? 2 : 3;
  };
  const TABS = [['', 'Genel bakış'], ['orders', 'Siparişlerim'], ['addresses', 'Adreslerim'], ['cards', 'Kayıtlı kartlarım'], ['coupons', 'Kuponlarım'], ['profile', 'Üyelik bilgilerim'], ['password', 'Şifre değiştir']];

  P.account = function (ctx) {
    const u = Store.user();
    const tab = ctx.parts[1] || '';
    if (!u) { location.replace('#/login?next=' + encodeURIComponent('account' + (tab ? '/' + tab : ''))); return; }
    App.setTitle('Hesabım');
    ctx.el.innerHTML = `<div class="page container"><div class="account">
      <nav class="acc-nav">
        <div class="hello"><b>Merhaba, ${esc(u.first)}</b><small>${esc(u.email)}</small></div>
        ${TABS.map(t => `<a href="#/account${t[0] ? '/' + t[0] : ''}" class="${t[0] === tab ? 'is-on' : ''}">${t[1]}</a>`).join('')}
        <a href="#/favorites">Favorilerim</a>
        <button id="logout">Çıkış yap</button>
      </nav>
      <section class="acc-panel" id="accPanel"></section></div></div>`;
    $('#logout').addEventListener('click', () => { Store.logout(); App.toast('Çıkış yaptınız.'); App.go('#/' + (App.state.gender || '')); });
    const panel = $('#accPanel');
    ({ '': overview, orders, addresses, cards, coupons, profile, password }[tab] || overview)(panel, Store.user());
  };

  function overview(el, u) {
    const ords = Store.orders();
    const avail = (u.coupons || []).filter(c => !(u.usedCoupons || []).includes(c));
    el.innerHTML = `<h2>Genel bakış</h2>
      <div class="tiles">
        <a class="tile" href="#/account/orders"><b>${ords.length}</b><span>Sipariş</span></a>
        <a class="tile" href="#/favorites"><b>${Store.favs().length}</b><span>Favori ürün</span></a>
        <a class="tile" href="#/account/coupons"><b>${avail.length + AZRA.coupons.filter(c => !c.membersOnly).length}</b><span>Kullanılabilir kupon</span></a>
      </div>
      <div class="sec__head" style="margin-bottom:16px"><h2 style="font-size:18px;margin:0">Son sipariş</h2>${ords.length ? '<a class="arrow-link" href="#/account/orders">Tümü →</a>' : ''}</div>
      ${ords.length ? orderHTML(ords[0]) : `<div class="box"><p>Henüz siparişiniz yok.</p><a class="btn btn--sm" style="margin-top:14px" href="#/shop?g=${App.state.gender || 'women'}">Alışverişe başla</a></div>`}
      <div class="box-list" style="margin-top:24px">
        <div class="box"><h4>Varsayılan adres</h4>${u.addresses.length ? `<p>${addrText(u.addresses.find(a => a.def) || u.addresses[0])}</p>` : '<p class="muted">Kayıtlı adresiniz yok.</p>'}<div class="box__actions"><a class="link" href="#/account/addresses">Adreslerimi yönet</a></div></div>
        <div class="box"><h4>Üyelik bilgileri</h4><p>${esc(u.first)} ${esc(u.last)}<br>${esc(u.email)}<br>${esc(u.phone || '')}</p><div class="box__actions"><a class="link" href="#/account/profile">Düzenle</a></div></div>
      </div>`;
    bindOrders(el);
  }

  const addrText = a => `<b style="font-weight:500">${esc(a.first)} ${esc(a.last)}</b><br>${esc(a.line)}<br>${esc(a.district)} / ${esc(a.city)} ${esc(a.zip || '')}<br>${esc(a.phone)}`;

  function orderHTML(o) {
    const st = orderStatus(o);
    const payTxt = o.payment.type === 'card' ? `${o.payment.brand} •••• ${o.payment.last4}` : o.payment.type === 'eft' ? 'Havale / EFT' : 'Kapıda ödeme';
    return `<div class="order">
      <div class="order__head">
        <div><small>Sipariş no</small>${o.no}</div>
        <div><small>Tarih</small>${new Date(o.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
        <div><small>Tutar</small>${AZRA.fmt(o.total)}</div>
        <div><small>Durum</small><span class="status" style="${st < 0 ? 'color:var(--err)' : ''}">${st < 0 ? 'İptal edildi' : STATUS[st]}</span></div>
        <div style="justify-self:end;display:flex;gap:8px">
          ${st === 0 ? `<button class="btn btn--ghost btn--sm" data-cancel="${o.no}">İptal et</button>` : ''}
          ${st === 3 ? `<button class="btn btn--ghost btn--sm" data-return="${o.no}">İade talebi</button>` : ''}
          <button class="btn btn--sm" data-detail="${o.no}">Detay</button></div>
      </div>
      <div class="order__body">
        ${st >= 0 ? `<div class="timeline">${STATUS.map((s, i) => `<div class="${i <= st ? 'is-done' : ''}">${s}</div>`).join('')}</div>` : ''}
        ${st === 2 ? `<p style="font-size:12.5px">Kargo takip no: <b style="font-weight:500">AZK${o.no.slice(2)}</b></p>` : ''}
        <div class="mini-lines" data-lines="${o.no}" style="display:none">${o.lines.map(l => { const p = AZRA.findProduct(l.id); return p ? App.lineHTML({ p, color: l.color, size: l.size, qty: l.qty, line: l.price * l.qty }, { readonly: true }) : ''; }).join('')}
          <div class="row" style="font-size:13px;margin-top:14px;gap:20px"><div><p class="eyebrow" style="margin-bottom:6px">Teslimat adresi</p><p>${addrText(o.address)}</p></div>
          <div><p class="eyebrow" style="margin-bottom:6px">Ödeme</p><p>${payTxt}${o.payment.inst > 1 ? ` · ${o.payment.inst} taksit` : ''}</p>
            <div style="margin-top:10px">${o.discount ? `<div class="sum-row disc"><span>İndirim</span><span>−${AZRA.fmt(o.discount)}</span></div>` : ''}<div class="sum-row"><span>Kargo</span><span>${o.shipping ? AZRA.fmt(o.shipping) : 'Ücretsiz'}</span></div><div class="sum-row total"><span>Toplam</span><span>${AZRA.fmt(o.total)}</span></div></div></div></div>
        </div>
      </div></div>`;
  }
  function bindOrders(el) {
    el.addEventListener('click', e => {
      const d = e.target.closest('[data-detail]');
      if (d) { const box = $(`[data-lines="${d.dataset.detail}"]`, el); const open = box.style.display === 'none'; box.style.display = open ? '' : 'none'; d.textContent = open ? 'Kapat' : 'Detay'; }
      const c = e.target.closest('[data-cancel]');
      if (c && confirm('Bu sipariş iptal edilsin mi? Ödemeniz 3 iş günü içinde iade edilir.')) {
        const all = Store.get('orders', []); const o = all.find(x => x.no === c.dataset.cancel); o.cancelled = true; Store.set('orders', all);
        App.toast('Siparişiniz iptal edildi.'); App.route();
      }
      const r = e.target.closest('[data-return]');
      if (r) {
        const o = Store.findOrder(r.dataset.return);
        const box = App.modal(`<h3>İade talebi · ${o.no}</h3><form id="rt">${o.lines.map((l, i) => `<label class="check"><input type="checkbox" name="i${i}"> ${esc(l.name)} · ${AZRA.colors[l.color].name} · ${l.size}</label>`).join('')}
          <div class="field" style="margin-top:12px"><label>İade nedeni</label><select class="select input"><option>Beden uymadı</option><option>Beğenmedim</option><option>Kusurlu ürün</option><option>Yanlış ürün gönderildi</option><option>Diğer</option></select></div>
          <button class="btn btn--block">İade kodu oluştur</button></form>`);
        $('#rt', box).addEventListener('submit', ev => { ev.preventDefault(); $('#rt', box).innerHTML = `<p>İade kodunuz: <b>IAD${o.no.slice(2)}</b></p><p class="muted" style="margin-top:8px">Bu kodla ürünü 7 gün içinde anlaşmalı kargo şubesine ücretsiz teslim edebilirsiniz.</p>`; });
      }
    });
  }

  function orders(el) {
    const list = Store.orders();
    el.innerHTML = `<h2>Siparişlerim</h2>${list.length ? list.map(orderHTML).join('') : `<div class="empty" style="padding:40px 0"><p>Henüz bir siparişiniz bulunmuyor.</p><a class="btn" href="#/shop?g=${App.state.gender || 'women'}">Alışverişe başla</a></div>`}`;
    bindOrders(el);
  }

  function addresses(el, u) {
    el.innerHTML = `<h2>Adreslerim</h2><div class="box-list">
      ${u.addresses.map(a => `<div class="box"><h4>${esc(a.title)} ${a.def ? '<span class="pill">Varsayılan</span>' : ''}</h4><p>${addrText(a)}</p>
        <div class="box__actions"><button data-edit="${a.id}">Düzenle</button>${a.def ? '' : `<button data-def="${a.id}">Varsayılan yap</button>`}<button data-del="${a.id}">Sil</button></div></div>`).join('')}
      <button class="box box--add" id="addAddr">+ Yeni adres ekle</button></div>`;
    const openForm = a => {
      const box = App.modal(`<h3>${a ? 'Adresi düzenle' : 'Yeni adres'}</h3><form id="af" novalidate>${App.addressFields(a || { first: u.first, last: u.last, phone: u.phone })}<button class="btn btn--block">Kaydet</button></form>`);
      App.bindPhone(box);
      $('#af', box).addEventListener('submit', e => {
        e.preventDefault(); const data = App.readAddress(e.target); if (!data) return;
        const me = Store.user(); let list = me.addresses.slice();
        if (a) list = list.map(x => x.id === a.id ? { ...x, ...data } : x);
        else list.push({ ...data, id: 'a' + Date.now().toString(36), def: !list.length });
        Store.updateUser({ addresses: list }); App.closeModal(); App.toast('Adres kaydedildi.'); App.route();
      });
    };
    $('#addAddr').addEventListener('click', () => openForm(null));
    el.addEventListener('click', e => {
      const me = Store.user();
      const ed = e.target.closest('[data-edit]'); if (ed) openForm(me.addresses.find(a => a.id === ed.dataset.edit));
      const df = e.target.closest('[data-def]'); if (df) { Store.updateUser({ addresses: me.addresses.map(a => ({ ...a, def: a.id === df.dataset.def })) }); App.route(); }
      const dl = e.target.closest('[data-del]');
      if (dl && confirm('Bu adres silinsin mi?')) {
        let list = me.addresses.filter(a => a.id !== dl.dataset.del);
        if (list.length && !list.some(a => a.def)) list[0].def = true;
        Store.updateUser({ addresses: list }); App.route();
      }
    });
  }

  function cards(el, u) {
    el.innerHTML = `<h2>Kayıtlı kartlarım</h2>
      <div class="notice">${ICON.lock}<span>Güvenliğiniz için kart numaranızın tamamı ve CVV kodu saklanmaz; yalnızca kartın son 4 hanesi, markası ve son kullanma tarihi tutulur.</span></div>
      <div class="box-list">
        ${u.cards.map(c => `<div class="box saved-card"><div style="display:flex;justify-content:space-between"><span class="cc__chip"></span><b style="font-style:italic;letter-spacing:.08em">${c.brand}</b></div>
          <div><p style="font-family:ui-monospace,Menlo,Consolas,monospace;font-size:17px;color:var(--light);letter-spacing:.1em">•••• •••• •••• ${c.last4}</p><p style="font-size:12px;margin-top:6px">${esc(c.holder)} · ${c.exp}</p></div>
          <div class="box__actions" style="margin-top:0"><button data-delcard="${c.id}">Kartı sil</button></div></div>`).join('')}
        <button class="box box--add" id="addCard">+ Yeni kart ekle</button>
      </div>`;
    $('#addCard').addEventListener('click', () => {
      const box = App.modal(`<h3>Yeni kart ekle</h3><form id="cf" novalidate autocomplete="off">
        <div class="field"><label>Kart numarası</label><input class="input" name="num" inputmode="numeric" maxlength="19" placeholder="0000 0000 0000 0000"></div>
        <div class="field"><label>Kart üzerindeki isim</label><input class="input" name="holder" style="text-transform:uppercase"></div>
        <div class="row"><div class="field"><label>Son kullanma (AA/YY)</label><input class="input" name="exp" maxlength="5" placeholder="AA/YY"></div><div class="field"><label>Kart adı (isteğe bağlı)</label><input class="input" name="label" placeholder="Maaş kartım"></div></div>
        <p class="muted" style="font-size:12px;margin-bottom:16px">Kart doğrulaması için bankanızdan 0,01 TL provizyon alınıp iade edilebilir (demo modunda işlem yapılmaz).</p>
        <button class="btn btn--block">Kartı kaydet</button></form>`);
      const f = $('#cf', box);
      f.elements.num.addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); });
      f.elements.exp.addEventListener('input', e => { let d = e.target.value.replace(/\D/g, '').slice(0, 4); if (d.length > 2) d = d.slice(0, 2) + '/' + d.slice(2); e.target.value = d; });
      f.addEventListener('submit', ev => {
        ev.preventDefault(); const el2 = f.elements; let ok = true;
        const chk = (i, c, m) => { App.setErr(i, c ? '' : m); if (!c) ok = false; };
        const br = V.brand(el2.num.value);
        chk(el2.num, V.luhn(el2.num.value) && !!br, 'Geçerli bir kart numarası girin.');
        chk(el2.holder, el2.holder.value.trim().split(/\s+/).length >= 2, 'Ad ve soyad girin.');
        chk(el2.exp, V.exp(el2.exp.value), 'Geçerli bir tarih girin.');
        if (!ok) return;
        const me = Store.user();
        Store.updateUser({ cards: [...me.cards, { id: 'c' + Date.now().toString(36), brand: br, last4: el2.num.value.replace(/\D/g, '').slice(-4), exp: el2.exp.value, holder: el2.holder.value.trim().toLocaleUpperCase('tr-TR') }] });
        el2.num.value = '';
        App.closeModal(); App.toast('Kartınız kaydedildi.'); App.route();
      });
    });
    el.addEventListener('click', e => {
      const d = e.target.closest('[data-delcard]');
      if (d && confirm('Bu kart silinsin mi?')) { Store.updateUser({ cards: Store.user().cards.filter(c => c.id !== d.dataset.delcard) }); App.route(); }
    });
  }

  function coupons(el, u) {
    const mine = AZRA.coupons.filter(c => !c.membersOnly || (u.coupons || []).includes(c.code));
    el.innerHTML = `<h2>Kuponlarım</h2>
      <form class="coupon-form" id="addCoupon" style="max-width:440px;margin:0 0 26px"><input class="input" placeholder="Kupon kodu ekle"><button class="btn btn--ghost">Ekle</button></form>
      <div class="box-list">${mine.map(c => {
        const used = (u.usedCoupons || []).includes(c.code);
        const val = c.type === 'percent' ? '%' + c.value + ' indirim' : c.type === 'amount' ? AZRA.fmt(c.value) + ' indirim' : 'Ücretsiz kargo';
        return `<div class="coupon-card ${used ? 'is-used' : ''}"><div><b>${val}</b><p class="muted" style="font-size:12.5px;margin-top:4px">${c.desc}</p><code>${c.code}</code></div>
          ${used ? '<span class="status">Kullanıldı</span>' : `<button class="btn btn--sm" data-copy="${c.code}">Kopyala</button>`}</div>`;
      }).join('')}</div>
      <p class="muted" style="font-size:12px;margin-top:20px">Her siparişte bir kupon kullanılabilir. Kuponlar indirimli ürünlerle birleştirilebilir.</p>`;
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-copy]'); if (!b) return;
      (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.copy) : Promise.reject()).then(() => App.toast(`${b.dataset.copy} kopyalandı.`), () => App.toast(`Kupon kodu: ${b.dataset.copy}`));
    });
    $('#addCoupon').addEventListener('submit', e => {
      e.preventDefault(); const code = $('input', e.target).value.trim().toUpperCase();
      const c = AZRA.coupons.find(x => x.code === code);
      if (!c) { App.toast('Geçersiz kupon kodu.'); return; }
      const me = Store.user();
      if (!(me.coupons || []).includes(code)) Store.updateUser({ coupons: [...(me.coupons || []), code] });
      App.toast('Kupon hesabınıza eklendi.'); App.route();
    });
  }

  function profile(el, u) {
    el.innerHTML = `<h2>Üyelik bilgilerim</h2><form id="pf" novalidate style="max-width:560px">
      <div class="row"><div class="field"><label>Ad</label><input class="input" name="first" value="${esc(u.first)}"></div><div class="field"><label>Soyad</label><input class="input" name="last" value="${esc(u.last)}"></div></div>
      <div class="field"><label>E-posta</label><input class="input" name="email" type="email" value="${esc(u.email)}"></div>
      <div class="field"><label>Cep telefonu</label><input class="input" name="phone" value="${esc(u.phone)}"></div>
      <div class="row"><div class="field"><label>Doğum tarihi</label><input class="input" type="date" name="birth" value="${esc(u.birth)}"></div>
        <div class="field"><label>Cinsiyet</label><select class="select input" name="gender"><option value="">Belirtmek istemiyorum</option><option value="women" ${u.gender === 'women' ? 'selected' : ''}>Kadın</option><option value="men" ${u.gender === 'men' ? 'selected' : ''}>Erkek</option></select></div></div>
      <h2 style="font-size:16px;margin:10px 0 14px">İletişim tercihleri</h2>
      <label class="check"><input type="checkbox" name="marketing" ${u.marketing ? 'checked' : ''}> Kampanya ve yeniliklerden e-posta ve SMS ile haberdar olmak istiyorum.</label>
      <button class="btn" style="margin-top:12px">Kaydet</button></form>
      <div style="margin-top:50px;padding-top:24px;border-top:1px solid var(--line)"><h2 style="font-size:16px;margin-bottom:8px">Hesabı sil</h2><p class="muted" style="font-size:13px;margin-bottom:14px">Hesabınız ve kayıtlı bilgileriniz kalıcı olarak silinir. Bu işlem geri alınamaz.</p><button class="remove" id="delAcc">Hesabımı sil</button></div>`;
    App.bindPhone(el);
    $('#pf').addEventListener('submit', e => {
      e.preventDefault(); const f = e.target.elements; let ok = true;
      const chk = (i, c, m) => { App.setErr(i, c ? '' : m); if (!c) ok = false; };
      chk(f.first, f.first.value.trim().length > 1, 'Ad girin.'); chk(f.last, f.last.value.trim().length > 1, 'Soyad girin.');
      chk(f.email, V.email(f.email.value), 'Geçerli e-posta girin.'); chk(f.phone, V.phone(f.phone.value), 'Geçerli telefon girin.');
      const email = f.email.value.trim().toLowerCase();
      if (ok && Store.users().some(x => x.email === email && x.id !== u.id)) { App.setErr(f.email, 'Bu e-posta başka bir hesapta kayıtlı.'); ok = false; }
      if (!ok) return;
      Store.updateUser({ first: f.first.value.trim(), last: f.last.value.trim(), email, phone: App.fmtPhone(f.phone.value), birth: f.birth.value, gender: f.gender.value, marketing: f.marketing.checked });
      App.toast('Bilgileriniz güncellendi.');
    });
    $('#delAcc').addEventListener('click', () => {
      if (confirm('Hesabınız kalıcı olarak silinecek. Emin misiniz?')) { Store.deleteAccount(); App.toast('Hesabınız silindi.'); App.go('#/'); }
    });
  }

  function password(el) {
    el.innerHTML = `<h2>Şifre değiştir</h2><form id="pwf" novalidate style="max-width:440px">
      <p class="form-msg" id="pwMsg"></p>
      ${pwField('old', 'Mevcut şifre', 'current-password')}${pwField('n1', 'Yeni şifre', 'new-password')}${pwField('n2', 'Yeni şifre tekrar', 'new-password')}
      <button class="btn">Şifreyi güncelle</button></form>`;
    bindPw(el);
    $('#pwf').addEventListener('submit', async e => {
      e.preventDefault(); const f = e.target.elements; const m = $('#pwMsg');
      if (f.n1.value.length < 8 || !/\d/.test(f.n1.value) || !/[A-Za-z]/.test(f.n1.value)) { m.className = 'form-msg bad'; m.textContent = 'Yeni şifre en az 8 karakter olmalı, harf ve rakam içermeli.'; return; }
      if (f.n1.value !== f.n2.value) { m.className = 'form-msg bad'; m.textContent = 'Yeni şifreler eşleşmiyor.'; return; }
      const r = await Store.changePassword(f.old.value, f.n1.value);
      if (!r.ok) { m.className = 'form-msg bad'; m.textContent = r.msg; return; }
      e.target.reset(); m.className = 'form-msg ok'; m.textContent = 'Şifreniz güncellendi.';
    });
  }
})();
