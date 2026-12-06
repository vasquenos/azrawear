/* ==========================================================
   azrawear — Durum yönetimi (sepet, favori, üyelik, sipariş)
   Bu bir ön yüz prototipidir: veriler tarayıcının
   localStorage alanında tutulur. Kart numarasının tamamı
   ve CVV hiçbir zaman saklanmaz.
   ========================================================== */
(function () {
  const K = k => 'azra_' + k;
  const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(K(k))); return v == null ? d : v; } catch (e) { return d; } };
  const set = (k, v) => localStorage.setItem(K(k), JSON.stringify(v));
  const listeners = new Set();
  const emit = () => listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } });

  async function hash(str) {
    if (window.crypto && crypto.subtle && window.isSecureContext) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return 'f' + (h >>> 0).toString(16);
  }

  const Store = {
    on(f) { listeners.add(f); },
    emit,

    /* ---------- Cinsiyet ---------- */
    get gender() { return sessionStorage.getItem('azra_gender') || get('gender', null); },
    setGender(g) { sessionStorage.setItem('azra_gender', g); set('gender', g); },

    /* ---------- Sepet ---------- */
    cart() { return get('cart', []); },
    addToCart(id, color, size, qty = 1) {
      const cart = this.cart();
      const key = `${id}|${color}|${size}`;
      const ex = cart.find(i => i.key === key);
      if (ex) ex.qty = Math.min(10, ex.qty + qty); else cart.push({ key, id, color, size, qty });
      set('cart', cart); emit();
    },
    updateQty(key, qty) {
      let cart = this.cart();
      if (qty <= 0) cart = cart.filter(i => i.key !== key);
      else cart.forEach(i => { if (i.key === key) i.qty = Math.min(10, qty); });
      set('cart', cart); emit();
    },
    removeItem(key) { this.updateQty(key, 0); },
    clearCart() { set('cart', []); set('coupon', null); emit(); },
    cartCount() { return this.cart().reduce((a, i) => a + i.qty, 0); },
    cartLines() {
      return this.cart().map(i => ({ ...i, p: AZRA.findProduct(i.id) })).filter(i => i.p)
        .map(i => ({ ...i, line: i.p.price * i.qty }));
    },
    subtotal() { return this.cartLines().reduce((a, i) => a + i.line, 0); },

    /* ---------- Kupon ---------- */
    coupon() { return get('coupon', null); },
    checkCoupon(code, subtotal) {
      code = (code || '').trim().toUpperCase();
      const c = AZRA.coupons.find(x => x.code === code);
      if (!code) return { ok: false, msg: 'Lütfen bir kupon kodu girin.' };
      if (!c) return { ok: false, msg: 'Geçersiz kupon kodu.' };
      const u = this.user();
      if (c.membersOnly) {
        if (!u) return { ok: false, msg: 'Bu kupon yalnızca üyelere özeldir. Lütfen giriş yapın.' };
        if ((u.usedCoupons || []).includes(code)) return { ok: false, msg: 'Bu kuponu daha önce kullandınız.' };
        if (!(u.coupons || []).includes(code)) return { ok: false, msg: 'Bu kupon hesabınızda tanımlı değil.' };
      }
      if (subtotal < c.min) return { ok: false, msg: `Bu kupon ${AZRA.fmt(c.min)} ve üzeri alışverişlerde geçerlidir.` };
      return { ok: true, coupon: c, msg: 'Kupon uygulandı.' };
    },
    applyCoupon(code) {
      const r = this.checkCoupon(code, this.subtotal());
      if (r.ok) { set('coupon', r.coupon.code); emit(); }
      return r;
    },
    removeCoupon() { set('coupon', null); emit(); },

    totals(methodId = 'standart') {
      const subtotal = this.subtotal();
      let discount = 0, couponObj = null, freeShipCoupon = false;
      const code = this.coupon();
      if (code) {
        const r = this.checkCoupon(code, subtotal);
        if (r.ok) {
          couponObj = r.coupon;
          if (r.coupon.type === 'percent') discount = Math.round(subtotal * r.coupon.value) / 100;
          else if (r.coupon.type === 'amount') discount = Math.min(subtotal, r.coupon.value);
          else if (r.coupon.type === 'shipping') freeShipCoupon = true;
        } else { set('coupon', null); }
      }
      const m = AZRA.shipping.methods.find(x => x.id === methodId) || AZRA.shipping.methods[0];
      const after = subtotal - discount;
      let shipping = m.price;
      if (subtotal === 0 || after >= AZRA.shipping.freeOver || freeShipCoupon) shipping = 0;
      return { subtotal, discount, shipping, total: Math.max(0, after + shipping), coupon: couponObj, method: m, freeLeft: Math.max(0, AZRA.shipping.freeOver - after) };
    },

    /* ---------- Favoriler ---------- */
    favs() { return get('favs', []); },
    isFav(id) { return this.favs().includes(id); },
    toggleFav(id) {
      let f = this.favs();
      const on = !f.includes(id);
      f = on ? [id, ...f] : f.filter(x => x !== id);
      set('favs', f); emit(); return on;
    },

    /* ---------- Son bakılanlar ---------- */
    recent() { return get('recent', []); },
    pushRecent(id) { set('recent', [id, ...this.recent().filter(x => x !== id)].slice(0, 8)); },

    /* ---------- Üyelik ---------- */
    users() { return get('users', []); },
    saveUsers(u) { set('users', u); },
    user() {
      const id = get('session', null) || sessionStorage.getItem('azra_session');
      return id ? this.users().find(u => u.id === id) || null : null;
    },
    async register(d) {
      const users = this.users();
      const email = d.email.trim().toLowerCase();
      if (users.some(u => u.email === email)) return { ok: false, msg: 'Bu e-posta adresiyle kayıtlı bir hesap zaten var.' };
      const salt = Math.random().toString(36).slice(2);
      const u = {
        id: 'u' + Date.now().toString(36), first: d.first.trim(), last: d.last.trim(), email, phone: d.phone || '',
        birth: d.birth || '', gender: d.gender || '', marketing: !!d.marketing,
        salt, pass: await hash(salt + d.password), createdAt: Date.now(),
        addresses: [], cards: [], coupons: ['HOSGELDIN10'], usedCoupons: []
      };
      users.push(u); this.saveUsers(users);
      set('session', u.id); emit();
      return { ok: true, user: u };
    },
    async login(email, password, remember = true) {
      const u = this.users().find(x => x.email === (email || '').trim().toLowerCase());
      if (!u || u.pass !== await hash(u.salt + password)) return { ok: false, msg: 'E-posta adresi veya şifre hatalı.' };
      if (remember) set('session', u.id); else { set('session', null); sessionStorage.setItem('azra_session', u.id); }
      emit(); return { ok: true, user: u };
    },
    logout() { set('session', null); sessionStorage.removeItem('azra_session'); set('coupon', null); emit(); },
    updateUser(patch) {
      const users = this.users(); const me = this.user(); if (!me) return null;
      const i = users.findIndex(u => u.id === me.id);
      users[i] = { ...users[i], ...patch }; this.saveUsers(users); emit(); return users[i];
    },
    async changePassword(oldP, newP) {
      const me = this.user();
      if (me.pass !== await hash(me.salt + oldP)) return { ok: false, msg: 'Mevcut şifreniz hatalı.' };
      const salt = Math.random().toString(36).slice(2);
      this.updateUser({ salt, pass: await hash(salt + newP) });
      return { ok: true };
    },
    deleteAccount() {
      const me = this.user(); if (!me) return;
      this.saveUsers(this.users().filter(u => u.id !== me.id)); this.logout();
    },

    /* ---------- Siparişler ---------- */
    orders() {
      const me = this.user(); const all = get('orders', []);
      return me ? all.filter(o => o.userId === me.id || o.email === me.email) : all.filter(o => o.guest && o.mine);
    },
    findOrder(no) { return get('orders', []).find(o => o.no === no); },
    placeOrder(o) {
      const all = get('orders', []);
      const me = this.user();
      const order = { ...o, no: 'AZ' + Date.now().toString().slice(-8), date: Date.now(), status: 0, userId: me ? me.id : null, guest: !me, mine: true };
      all.unshift(order); set('orders', all);
      if (me && o.couponCode) {
        const used = [...(me.usedCoupons || []), o.couponCode];
        this.updateUser({ usedCoupons: used });
      }
      set('cart', []); set('coupon', null); emit();
      return order;
    },

    /* ---------- Bülten ---------- */
    subscribe(email) { const l = get('newsletter', []); if (!l.includes(email)) l.push(email); set('newsletter', l); },

    get(k, d) { return get(k, d); }, set(k, v) { set(k, v); }
  };

  window.Store = Store;
})();
