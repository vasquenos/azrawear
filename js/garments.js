/* ==========================================================
   azrawear — Kıyafet çizimleri (yer tutucu görseller)
   Gerçek PNG geldiğinde data.js'te images ile değiştirilir.
   ========================================================== */
(function () {
  let uid = 0;

  function hexToRgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
  function rgbToHex(r) { return '#' + r.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
  function shade(hex, amt) {
    const c = hexToRgb(hex);
    return rgbToHex(c.map(v => amt > 0 ? v + (255 - v) * amt : v * (1 + amt)));
  }
  function lum(hex) { const [r, g, b] = hexToRgb(hex); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }

  const LONG = 'M76 20 Q100 34 124 20 L156 30 Q170 44 176 80 L186 196 L162 200 L150 92 L150 216 L50 216 L50 92 L38 200 L14 196 L24 80 Q30 44 44 30 Z';
  const RIBS = 'M15.5 184 L39.5 188 M184.5 184 L160.5 188 M50 204 L150 204';
  const HOOD = 'M68 28 Q66 0 100 0 Q134 0 132 28 L124 20 Q100 34 76 20 Z';

  // path: ana silüet · det: ön detaylar (çizgi) · back: arkada kalan parçalar (dolgu, koyu)
  const S = {
    tshirt:   { path: 'M78 18 Q100 36 122 18 L154 30 L188 76 L164 92 L148 74 L150 220 L50 220 L52 74 L36 92 L12 76 L46 30 Z',
                det: 'M82 21 Q100 40 118 21 M70 110 Q74 160 68 206 M132 120 Q127 160 133 204' },
    croptop:  { path: 'M78 18 Q100 36 122 18 L146 26 L170 58 L152 70 L140 58 L140 142 L60 142 L60 58 L48 70 L30 58 L54 26 Z',
                det: 'M82 21 Q100 40 118 21 M60 132 L140 132' },
    tank:     { path: 'M80 18 Q100 54 120 18 L132 18 Q130 60 148 80 L150 216 L50 216 L52 80 Q70 60 68 18 Z',
                det: 'M83 20 Q100 50 117 20 M74 120 Q78 160 72 206 M128 120 Q124 160 130 206' },
    body:     { path: 'M72 18 L72 44 L128 44 L128 18 L136 18 Q134 60 146 80 L146 150 Q142 186 114 208 L86 208 Q58 186 54 150 L54 80 Q66 60 64 18 Z',
                det: 'M76 20 L76 40 L124 40 L124 20 M58 150 Q72 186 92 206 M142 150 Q128 186 108 206' },
    bodylong: { path: 'M80 18 Q100 30 120 18 L146 26 Q160 40 164 76 L176 196 L156 200 L144 92 L144 150 Q140 186 114 208 L86 208 Q60 186 56 150 L56 92 L44 200 L24 196 L36 76 Q40 40 54 26 Z',
                det: 'M82 21 Q100 32 118 21 M60 150 Q74 186 92 206 M140 150 Q126 186 108 206' },
    sweatshirt: { path: LONG, det: 'M79 22 Q100 40 121 22 ' + RIBS },
    hoodie:   { path: LONG, back: HOOD, inner: 'M78 21 Q100 44 122 21 Q100 32 78 21 Z',
                det: RIBS + ' M93 34 L90 74 M107 34 L110 74 M66 150 L134 150 L142 198 L58 198 Z' },
    halfzip:  { path: LONG, collar: 'M76 20 L77 6 Q100 12 123 6 L124 20 Q100 32 76 20 Z',
                det: RIBS + ' M100 18 L100 92', pull: [100, 92] },
    jacket:   { path: LONG.replace('L150 216 L50 216', 'L152 218 L48 218'), back: HOOD,
                collar: 'M74 20 L75 8 Q100 16 125 8 L126 20 Q100 32 74 20 Z',
                det: 'M100 22 L100 218 M62 140 L72 180 M138 140 L128 180 M15.5 184 L39.5 188 M184.5 184 L160.5 188', pull: [100, 60] },
    cropjacket: { path: 'M76 20 Q100 34 124 20 L156 30 Q170 44 176 80 L186 196 L162 200 L150 92 L150 150 L50 150 L50 92 L38 200 L14 196 L24 80 Q30 44 44 30 Z',
                collar: 'M76 20 L77 6 Q100 12 123 6 L124 20 Q100 32 76 20 Z',
                det: 'M100 18 L100 150 M50 138 L150 138 M15.5 184 L39.5 188 M184.5 184 L160.5 188', pull: [100, 40] },
    puffer:   { path: 'M74 20 Q100 34 126 20 L158 30 Q176 44 182 80 L190 196 L164 202 L154 96 L156 218 L44 218 L46 96 L36 202 L10 196 L18 80 Q24 44 42 30 Z',
                collar: 'M72 22 L73 4 Q100 12 127 4 L128 22 Q100 34 72 22 Z',
                det: 'M100 20 L100 218 M46 60 L154 60 M46 100 L154 100 M46 140 L154 140 M46 180 L154 180 M22 90 L44 88 M20 130 L42 128 M18 170 L40 168 M178 90 L156 88 M180 130 L158 128 M182 170 L160 168', pull: [100, 50] },
    leggings: { path: 'M64 20 L136 20 L139 40 L130 226 L110 226 L102 80 L98 80 L90 226 L70 226 L61 40 Z',
                det: 'M61 40 L139 40 M78 60 Q84 140 80 220 M122 60 Q116 140 120 220', bottom: true },
    flare:    { path: 'M64 20 L136 20 L139 40 L131 150 Q138 200 148 226 L108 226 Q106 180 102 80 L98 80 Q94 180 92 226 L52 226 Q62 200 69 150 L61 40 Z',
                det: 'M61 40 L139 40', bottom: true },
    joggers:  { path: 'M58 20 L142 20 L146 38 L140 206 L114 208 L102 78 L98 78 L86 208 L60 206 L54 38 Z',
                det: 'M54 38 L146 38 M96 30 L92 58 M104 30 L108 58 M57 52 Q70 60 72 84 M143 52 Q130 60 128 84 M60.5 194 L86.8 196 M113.2 196 L139.5 194', bottom: true },
    wideleg:  { path: 'M60 20 L140 20 L144 38 L156 226 L106 226 L101 82 L99 82 L94 226 L44 226 L56 38 Z',
                det: 'M56 38 L144 38 M96 30 L93 56 M104 30 L107 56 M76 60 Q80 150 72 222 M124 60 Q120 150 128 222', bottom: true },
    shorts:   { path: 'M56 20 L144 20 L148 38 L156 126 L108 132 L101 76 L99 76 L92 132 L44 126 L52 38 Z',
                det: 'M52 38 L148 38 M96 30 L93 54 M104 30 L107 54 M55 50 Q66 58 68 78 M145 50 Q134 58 132 78', bottom: true }
  };

  function garmentSVG(type, hex, opts) {
    opts = opts || {};
    const s = S[type] || S.tshirt;
    const id = 'gg' + (++uid);
    const isLight = lum(hex) > 0.72;
    const line = isLight ? 'rgba(0,0,0,.14)' : lum(hex) > 0.4 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.13)';
    const back = opts.view === 'back';
    const vb = opts.view === 'detail' ? '48 6 104 124' : '0 0 200 240';
    let out = `<svg class="garment-svg" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0.25">
<stop offset="0" stop-color="${shade(hex, isLight ? 0.4 : 0.14)}"/><stop offset=".5" stop-color="${hex}"/><stop offset="1" stop-color="${shade(hex, -0.22)}"/></linearGradient>
<linearGradient id="${id}s" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".18" stop-color="#000" stop-opacity="0"/></linearGradient></defs>`;
    if (s.back) out += `<path d="${s.back}" fill="${shade(hex, -0.28)}"/>`;
    out += `<path d="${s.path}" fill="url(#${id})" stroke="${isLight ? 'rgba(0,0,0,.12)' : 'none'}" stroke-width="1"/>`;
    out += `<path d="${s.path}" fill="url(#${id}s)"/>`;
    if (s.inner && !back) out += `<path d="${s.inner}" fill="${shade(hex, -0.35)}"/>`;
    if (s.collar) out += `<path d="${s.collar}" fill="${shade(hex, -0.12)}" stroke="${line}" stroke-width="1"/>`;
    if (s.det) {
      const d = back ? (s.path.indexOf('L186 196') > -1 ? RIBS : (s.bottom ? s.det.split(' M')[0] : '')) : s.det;
      if (d) out +=`<path d="${d}" fill="none" stroke="${line}" stroke-width="1.4" stroke-linecap="round"/>`;
    }
    if (s.pull && !back) out += `<rect x="${s.pull[0] - 2.5}" y="${s.pull[1]}" width="5" height="10" rx="1.5" fill="${isLight ? '#9a9a9a' : '#cfd2d2'}"/>`;
    out += '</svg>';
    return out;
  }

  function hangerSVG(bottom) {
    const hook = '<path d="M100 36 L100 24 Q100 10 111 10 Q121 10 121 18 Q121 24 114 25" fill="none" stroke="#0d0d0d" stroke-width="3" stroke-linecap="round"/>';
    if (bottom) {
      return `<svg class="hanger-svg" viewBox="0 0 200 60" aria-hidden="true">${hook}
<path d="M100 36 L58 44 M100 36 L142 44" stroke="#0d0d0d" stroke-width="2.5" stroke-linecap="round"/>
<rect x="50" y="42" width="100" height="5" rx="2" fill="#0d0d0d"/>
<rect x="60" y="45" width="8" height="12" rx="1" fill="#2a2a2a"/><rect x="132" y="45" width="8" height="12" rx="1" fill="#2a2a2a"/></svg>`;
    }
    return `<svg class="hanger-svg" viewBox="0 0 200 60" aria-hidden="true">${hook}
<path d="M100 36 L24 55 Q16 58 24 60 L176 60 Q184 58 176 55 Z" fill="none" stroke="#0d0d0d" stroke-width="3" stroke-linejoin="round"/></svg>`;
  }

  function isBottom(type) { return !!(S[type] || {}).bottom; }

  /* Ürün görseli: fotoğraf varsa onu, yoksa çizimi döndürür
     view: front | back | detail | detail-low | zoom */
  function photoSrc(p, color, back) { return `assets/products/${p.photo}-${color}${back ? '-back' : ''}.webp?v=4`; }
  /* Sürpriz Enerji Kutusu: yılbaşı desenli, kapaklı hediye kutusu */
  let boxN = 0;
  function boxSVG() {
    const id = 'xb' + (++boxN);
    const star = (cx, cy, R, r, n = 6) => Array.from({ length: n * 2 }, (_, i) => {
      const a = Math.PI * i / n - Math.PI / 2, k = i % 2 ? r : R;
      return (cx + k * Math.cos(a)).toFixed(1) + ',' + (cy + k * Math.sin(a)).toFixed(1);
    }).join(' ');
    const flower = (x, y, R) => `<polygon points="${star(x, y, R, R * .42)}" fill="#c92a30"/><circle cx="${x}" cy="${y}" r="${R * .22}" fill="#f6ecdd"/>`;
    const santa = (x, y) => `<g transform="translate(${x},${y}) scale(1.35)"><ellipse rx="6.4" ry="5.6" fill="#f7efe3" stroke="#d9934f" stroke-width=".8"/><circle cy="1" r="2.8" fill="#f0b48a"/><path d="M-4.6 -1.2 Q0 -7.5 4.6 -1.2 Z" fill="#d22f33"/><rect x="-4.8" y="-1.6" width="9.6" height="1.5" rx=".7" fill="#fff"/><circle cx="-1" cy="1" r=".45" fill="#3a2a22"/><circle cx="1" cy="1" r=".45" fill="#3a2a22"/><circle cy="2.3" r=".6" fill="#e0574f"/></g>`;
    const ball = (x, y, r) => `<g transform="translate(${x},${y})"><circle r="${r}" fill="#f4eee6"/><g clip-path="url(#${id}c)"><rect x="${-r}" y="${-r}" width="${r * .45}" height="${r * 2}" fill="#d63a3a"/><rect x="${-r * .2}" y="${-r}" width="${r * .45}" height="${r * 2}" fill="#d63a3a"/><rect x="${r * .6}" y="${-r}" width="${r * .45}" height="${r * 2}" fill="#d63a3a"/></g></g>`;
    const candy = (x, y) => `<g transform="translate(${x},${y}) rotate(-25)"><polygon points="-6,-2 -3.4,0 -6,2" fill="#d63a3a"/><polygon points="6,-2 3.4,0 6,2" fill="#d63a3a"/><ellipse rx="3.6" ry="2.3" fill="#f4eee6"/><path d="M-2 -2.1 L-.6 2.2 M.8 -2.2 L2.2 2" stroke="#d63a3a" stroke-width="1.1"/></g>`;
    const leaf = (x, y, rot) => `<ellipse cx="${x}" cy="${y}" rx="3.8" ry="1.7" fill="#6aa552" transform="rotate(${rot} ${x} ${y})"/>`;
    const dot = (x, y, c, r = .9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
    const tile = flower(11, 11, 8.5) + santa(36, 13) + ball(32, 36, 4.8) + candy(11, 33) + leaf(22, 23, -30) + leaf(44, 24, 20)
      + dot(21, 4, '#f6ecdd') + dot(3, 22, '#d63a3a', 1.2) + dot(23, 41, '#8fc65a', 1.1) + dot(42, 44, '#f6ecdd') + dot(47, 5, '#8fc65a') + dot(16, 47, '#f6ecdd', .7);
    const pat = (pid, tf) => `<pattern id="${pid}" width="50" height="50" patternUnits="userSpaceOnUse" patternTransform="${tf}"><rect width="50" height="50" fill="#1e4b2d"/>${tile}</pattern>`;
    return `<svg class="energy-box" viewBox="0 0 200 240" role="img" aria-label="Sürpriz Enerji Kutusu">
      <defs><clipPath id="${id}c"><circle r="4.8"/></clipPath>
        ${pat(id + 'l', 'matrix(.72,.36,0,.72,30,98)')}${pat(id + 'r', 'matrix(.72,-.36,0,.72,100,133)')}${pat(id + 't', 'matrix(.72,.36,-.72,.36,100,60)')}</defs>
      <ellipse cx="100" cy="212" rx="74" ry="10" fill="#0d0d0d" opacity=".14"/>
      <polygon points="30,98 100,133 100,206 30,171" fill="url(#${id}l)"/>
      <polygon points="30,98 100,133 100,206 30,171" fill="#000" opacity=".22"/>
      <polygon points="100,133 170,98 170,171 100,206" fill="url(#${id}r)"/>
      <polygon points="100,133 170,98 170,171 100,206" fill="#000" opacity=".08"/>
      <polygon points="100,60 170,95 100,130 30,95" fill="url(#${id}t)"/>
      <polygon points="100,60 170,95 100,130 30,95" fill="#fff" opacity=".06"/>
      <polygon points="30,95 100,130 100,135 30,100" fill="url(#${id}l)"/>
      <polygon points="30,95 100,130 100,135 30,100" fill="#000" opacity=".12"/>
      <polygon points="100,130 170,95 170,100 100,135" fill="url(#${id}r)"/>
      <polyline points="30,100 100,135 170,100" fill="none" stroke="#0e2716" stroke-width="1.2" opacity=".7"/>
      <polyline points="30,95 100,130 170,95" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".8"/>
      <line x1="100" y1="135" x2="100" y2="206" stroke="#fff" stroke-opacity=".1" stroke-width=".8"/>
    </svg>`;
  }

  function productVisual(p, color, view) {
    color = color || p.colors[0];
    if (p.box) return boxSVG();
    if (p.photo) {
      const back = view === 'back' && p.back;
      const cls = view === 'detail' ? ' ph--detail' : view === 'detail-low' ? ' ph--detail ph--low' : '';
      return `<img class="ph${cls}" src="${photoSrc(p, color, back)}" alt="${p.name} — ${AZRA.colors[color].name}${back ? ' (arka)' : ''}" loading="lazy" decoding="async">`;
    }
    const real = p.images && (p.images[color + (view && view !== 'front' ? '-' + view : '')] || (view !== 'detail' && view !== 'back' && p.images[color]));
    if (real) return `<img src="${real}" alt="${p.name} — ${AZRA.colors[color].name}" loading="lazy">`;
    return garmentSVG(p.type, AZRA.colors[color].hex, { view });
  }

  AZRA.garmentSVG = garmentSVG;
  AZRA.hangerSVG = hangerSVG;
  AZRA.isBottom = isBottom;
  AZRA.productVisual = productVisual;
  AZRA.photoSrc = photoSrc;
  /* Ürün sayfası galerisinde gösterilecek görünümler */
  AZRA.galleryViews = p => !p.photo ? ['front', 'back', 'detail'] : p.back ? ['front', 'back', 'detail', 'detail-low'] : ['front', 'detail'];
  AZRA.shade = shade;
})();
