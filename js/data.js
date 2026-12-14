/* ==========================================================
   azrawear — Katalog verisi
   Ürün eklemek / düzenlemek için bu dosyayı düzenleyin.
   Ürün fotoğrafları assets/products/ klasöründedir.
   ========================================================== */
window.AZRA = window.AZRA || {};

AZRA.colors = {
  siyah:   { name: 'Siyah',   hex: '#1b1b1c' },
  beyaz:   { name: 'Beyaz',   hex: '#f5f5f2' },
  gri:     { name: 'Gri',     hex: '#8d9194' },
  mavi:    { name: 'Mavi',    hex: '#2d48a6' },
  kirmizi: { name: 'Kırmızı', hex: '#b0202b' },
  sari:    { name: 'Sarı',    hex: '#f3e39a' },
  pembe:   { name: 'Pembe',   hex: '#e9b7bb' }
};

AZRA.categories = {
  women: [
    { slug: 'taytlar',           name: 'Taytlar' },
    { slug: 'ceketler',          name: 'Ceketler' },
    { slug: 'atletler',          name: 'Atletler' },
    { slug: 'tisortler-tops',    name: 'Tişörtler & Tops' },
    { slug: 'hoodie-sweatshirt', name: 'Hoodieler & Sweatshirtler' },
    { slug: 'esofmanlar',        name: 'Eşofmanlar' },
    { slug: 'bolerolar',         name: 'Bolerolar' }
  ],
  men: [
    { slug: 'ceketler',          name: 'Ceketler' },
    { slug: 'tisortler',         name: 'Tişörtler' },
    { slug: 'esofmanlar',        name: 'Eşofmanlar' },
    { slug: 'sortlar',           name: 'Şortlar' },
    { slug: 'sweatshirt-hoodie', name: 'Sweatshirt ve Hoodieler' }
  ]
};

AZRA.menuColors = {
  women: ['sari', 'kirmizi', 'mavi', 'siyah', 'pembe'],
  men:   ['beyaz', 'siyah', 'gri', 'mavi', 'kirmizi']
};

AZRA.genderName = { women: 'Kadın', men: 'Erkek' };

const W_SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const M_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

/* ==========================================================
   ÜRÜNLER — yalnızca Azrawebmodeller/Oluşturulacaklar
   klasöründeki çekimler. Görseller: assets/products/
   photo: dosya ön eki → assets/products/<photo>-<renk>.webp
   back : true ise <photo>-<renk>-back.webp arka görseli de var
   type : askıdaki çizim tipi (garments.js)
   ========================================================== */
const W_COLORS = ['siyah', 'pembe', 'sari', 'mavi', 'kirmizi'];
const M_COLORS = ['siyah', 'beyaz', 'gri', 'mavi', 'kirmizi'];
const rot = (arr, n) => arr.slice(n % arr.length).concat(arr.slice(0, n % arr.length));

AZRA.products = [
  // ---------------- KADIN ----------------
  { id: 'w01', gender: 'women', cat: 'atletler', type: 'tank', photo: 'w-atlet1', name: 'Askılı Ribli Atlet', price: 890, isNew: true,
    desc: 'İnce askılı, vücuda oturan ribli atlet. Göğüste azrawear baskısı, uzun boy kesimiyle tayt ve şortlarla tam uyum.', fabric: '%88 Polyamid, %12 Elastan · Rib örgü' },
  { id: 'w02', gender: 'women', cat: 'atletler', type: 'tank', photo: 'w-atlet2', name: 'Halter Yaka Atlet', price: 950, best: true,
    desc: 'Boyundan bağlanan halter yaka ve açık sırt detayı. Dikişsiz yapısı ile antrenmanda ikinci ten hissi.', fabric: '%78 Polyamid, %22 Elastan · Seamless' },
  { id: 'w03', gender: 'women', cat: 'bolerolar', type: 'cropjacket', photo: 'w-bolero', name: 'Bolero & Bandeau Takım', price: 1290, isNew: true,
    desc: 'Uzun kollu bolero ve bandeau top bir arada. Stüdyoda katmanlı, sokakta iddialı bir görünüm.', fabric: '%80 Polyamid, %20 Elastan' },
  { id: 'w04', gender: 'women', cat: 'ceketler', type: 'cropjacket', photo: 'w-ceket1', name: 'Slim Fit Fermuarlı Ceket', price: 1690, best: true,
    desc: 'Tam boy fermuarlı, dik yakalı ve başparmak delikli slim fit ceket. Yüksek bel taytlarla takım olarak tasarlandı.', fabric: '%75 Polyamid, %25 Elastan · 4 yönlü esnek' },
  { id: 'w05', gender: 'women', cat: 'ceketler', type: 'jacket', photo: 'w-ceket2', name: 'Oversize Track Ceket', price: 1990, oldPrice: 2390,
    desc: 'Düşük omuzlu oversize track ceket; lastikli etek ucu ve dik yaka. Eşofman altıyla takım olarak kombinlenebilir.', fabric: '%100 Polyester · Hafif dokuma' },
  { id: 'w06', gender: 'women', cat: 'esofmanlar', type: 'wideleg', photo: 'w-esofman1', name: 'Wide Leg Eşofman Altı', price: 1390,
    desc: 'Katlanabilir yüksek bel, bol ve akışkan paça. Fitted tişörtlerle dengeli bir siluet.', fabric: '%70 Pamuk, %30 Modal' },
  { id: 'w07', gender: 'women', cat: 'esofmanlar', type: 'wideleg', photo: 'w-esofman2', name: 'Crop Ceketli Eşofman Takımı', price: 2490, isNew: true,
    desc: 'Lastikli kısa ceket ve biye detaylı geniş paça eşofman altı. Takım olarak satılır.', fabric: '%100 Polyester · Parlak olmayan dokuma' },
  { id: 'w08', gender: 'women', cat: 'hoodie-sweatshirt', type: 'hoodie', photo: 'w-hoodie1', name: 'Fermuarlı Hoodie', price: 1790, best: true,
    desc: 'İçi yumuşak şardonlu, tam boy fermuarlı ve rahat kalıp kapüşonlu üst.', fabric: '%80 Pamuk, %20 Polyester · 380 g/m²' },
  { id: 'w09', gender: 'women', cat: 'hoodie-sweatshirt', type: 'halfzip', photo: 'w-hoodie2', name: 'Yarım Fermuarlı Sweatshirt', price: 1590,
    desc: 'Dik yaka, yarım fermuar ve geniş kalıp. Lastikli etek ucuyla bele oturur.', fabric: '%80 Pamuk, %20 Polyester' },
  { id: 'w10', gender: 'women', cat: 'taytlar', type: 'leggings', photo: 'w-tayt1', name: 'Kapri Tayt Takım', price: 1190, oldPrice: 1390,
    desc: 'V yaka atlet ve diz altı kapri tayt. Toparlayıcı yüksek bel ile gün boyu konfor.', fabric: '%78 Polyamid, %22 Elastan · 260 g/m²' },
  { id: 'w11', gender: 'women', cat: 'taytlar', type: 'leggings', photo: 'w-tayt2', name: 'Yüksek Bel Tayt', price: 1190, best: true,
    desc: 'Dikişsiz, yüksek bel ve tam boy tayt. Spor sütyeniyle birlikte kombinlenmiştir; tayt tek satılır.', fabric: '%92 Polyamid, %8 Elastan · Seamless' },
  { id: 'w12', gender: 'women', cat: 'tisortler-tops', type: 'tshirt', photo: 'w-tshirt1', name: 'Fitted Tişört', price: 690,
    desc: 'Vücuda oturan, reglan kollu kısa kollu tişört. Antrenman ve günlük kullanım için.', fabric: '%90 Polyamid, %10 Elastan' },
  { id: 'w13', gender: 'women', cat: 'tisortler-tops', type: 'croptop', photo: 'w-tshirt2', name: 'Crop Tişört', price: 650, isNew: true,
    desc: 'Bel üstü kısa boy, fitted kalıp tişört. Bağcıklı şort ve yüksek bel taytlarla uyumlu.', fabric: '%95 Pamuk, %5 Elastan' },

  // ---------------- ERKEK ----------------
  { id: 'm01', gender: 'men', cat: 'ceketler', type: 'jacket', photo: 'm-ceket1', name: 'Hafif Fermuarlı Ceket', price: 2190, isNew: true,
    desc: 'Dik yakalı, tam boy fermuarlı hafif ceket. Göğüste azrawear baskısı.', fabric: '%100 Geri dönüştürülmüş Polyester' },
  { id: 'm02', gender: 'men', cat: 'ceketler', type: 'jacket', photo: 'm-ceket2', name: 'Panelli Rüzgarlık', price: 2490, best: true,
    desc: 'Kontrast yan paneller ve biye detaylı, su itici rüzgarlık. Lastikli etek ucu.', fabric: '%100 Polyamid · Su itici kaplama' },
  { id: 'm03', gender: 'men', cat: 'esofmanlar', type: 'joggers', photo: 'm-esofman1', name: 'Şerit Detaylı Eşofman Takımı', price: 2990, isNew: true,
    desc: 'Yarım fermuarlı üst ve kavisli şerit detaylı bol paça alt. Takım olarak satılır.', fabric: '%100 Polyester · Hafif dokuma' },
  { id: 'm04', gender: 'men', cat: 'esofmanlar', type: 'joggers', photo: 'm-esofman2', name: 'Biyeli Eşofman Takımı', price: 2790, oldPrice: 3290,
    desc: 'Dik yakalı yarım fermuarlı üst ve yan biyeli eşofman altı. Rahat, düz paça kalıp.', fabric: '%80 Pamuk, %20 Polyester' },
  { id: 'm05', gender: 'men', cat: 'sweatshirt-hoodie', type: 'sweatshirt', photo: 'm-hoodie1', name: 'Crewneck Sweatshirt', price: 1590, best: true,
    desc: 'Bisiklet yaka, ribanalı kol ve etek ucu. Ağır pamuk, rahat kalıp.', fabric: '%80 Pamuk, %20 Polyester · 380 g/m²' },
  { id: 'm06', gender: 'men', cat: 'sweatshirt-hoodie', type: 'hoodie', photo: 'm-hoodie2', back: true, name: 'Oversize Hoodie', price: 1890, best: true,
    desc: 'Çift katlı kapüşon, kanguru cep ve düşük omuzlu oversize kalıp.', fabric: '%80 Pamuk, %20 Polyester · 400 g/m²' },
  { id: 'm07', gender: 'men', cat: 'tisortler', type: 'halfzip', photo: 'm-tshirt1', name: 'Uzun Kollu Antrenman Üstü', price: 1190, isNew: true,
    desc: 'Çeyrek fermuarlı, reglan kollu ve vücuda oturan antrenman üstü. Hızlı kuruyan teknik örgü.', fabric: '%88 Polyester, %12 Elastan' },
  { id: 'm08', gender: 'men', cat: 'tisortler', type: 'tshirt', photo: 'm-tshirt2', name: 'Performans Tişört', price: 790,
    desc: 'Omuzda üç şerit detaylı, ter tutmayan performans tişört.', fabric: '%100 Polyester · Nefes alan örgü' },
  { id: 'm09', gender: 'men', cat: 'sortlar', type: 'shorts', photo: 'm-sort1', name: 'Antrenman Şortu', price: 790, best: true,
    desc: 'Hafif, iç astarlı ve yan fermuarlı cepli antrenman şortu.', fabric: '%100 Polyester' },
  { id: 'm10', gender: 'men', cat: 'sortlar', type: 'shorts', photo: 'm-sort2', name: 'Basketbol Şortu', price: 850, oldPrice: 990,
    desc: 'Kontrast biyeli, file dokulu diz üstü basketbol şortu.', fabric: '%100 Polyester · Mesh' }
];

AZRA.products.forEach((p, i) => {
  p.colors = rot(p.gender === 'women' ? W_COLORS : M_COLORS, i);
  p.sizes = p.gender === 'women' ? W_SIZES : M_SIZES;
  // Örnek stok: bazı bedenler tükenmiş görünsün
  p.soldOut = [p.sizes[(i * 3) % 5]].filter(() => i % 3 === 0);
  p.rating = (4.3 + ((i * 7) % 7) / 10).toFixed(1);
  p.reviews = 12 + ((i * 37) % 140);
});

/* Hangi fotoğrafta hangi manken var: her renk ayrı bir mankenle çekildi. */
AZRA.modelOf = (p, color) => p.gender + ':' + color;

AZRA.coupons = [
  { code: 'HOSGELDIN10', type: 'percent', value: 10, min: 0, membersOnly: true, desc: 'Yeni üyelere özel ilk siparişte %10 indirim.' },
  { code: 'AZRA250', type: 'amount', value: 250, min: 2000, desc: '2.000 TL ve üzeri alışverişte 250 TL indirim.' },
  { code: 'KARGOBEDAVA', type: 'shipping', value: 0, min: 750, desc: '750 TL üzeri siparişlerde kargo bedava.' },
  { code: 'KIS20', type: 'percent', value: 20, min: 3000, desc: '3.000 TL ve üzeri alışverişte %20 indirim.' }
];

AZRA.shipping = {
  freeOver: 4000,
  methods: [
    { id: 'standart', name: 'Standart Teslimat', price: 99.9, eta: '2–4 iş günü' },
    { id: 'hizli', name: 'Hızlı Teslimat', price: 179.9, eta: 'Ertesi iş günü' },
    { id: 'magaza', name: 'Mağazadan Teslim Al', price: 0, eta: '3–5 iş günü' }
  ]
};

AZRA.installments = [
  { n: 1, rate: 0 }, { n: 2, rate: 0 }, { n: 3, rate: 0 },
  { n: 6, rate: 0.089 }, { n: 9, rate: 0.139 }
];

AZRA.sizeGuide = {
  women: { head: ['Beden', 'Göğüs (cm)', 'Bel (cm)', 'Basen (cm)'],
    rows: [['XS', '78–82', '60–64', '86–90'], ['S', '82–86', '64–68', '90–94'], ['M', '86–90', '68–72', '94–98'], ['L', '90–96', '72–78', '98–104'], ['XL', '96–102', '78–84', '104–110']] },
  men: { head: ['Beden', 'Göğüs (cm)', 'Bel (cm)', 'Kalça (cm)'],
    rows: [['S', '88–94', '74–80', '90–96'], ['M', '94–100', '80–86', '96–102'], ['L', '100–106', '86–92', '102–108'], ['XL', '106–112', '92–98', '108–114'], ['XXL', '112–118', '98–104', '114–120']] }
};

AZRA.sampleReviews = [
  { name: 'Elif K.', stars: 5, text: 'Kumaşı çok kaliteli, kalıbı tam beklediğim gibi. Kendi bedenimi aldım, mükemmel oturdu.' },
  { name: 'Mert A.', stars: 4, text: 'Rengi fotoğraftaki gibi. Kargo hızlıydı, paketleme özenliydi.' },
  { name: 'Zeynep T.', stars: 5, text: 'Yıkamadan sonra formunu kaybetmedi. Bir rengini daha alacağım.' }
];

/* Sepette "Yanında iyi gider" olarak önerilen ek ürünler (mağaza listelerinde görünmez) */
AZRA.extras = [
  { id: 'x01', gender: 'unisex', cat: 'ekstra', type: 'box', box: true, name: 'Sürpriz Enerji Kutusu', price: 0, maxQty: 1,
    colors: ['siyah'], sizes: ['Tek'], soldOut: [],
    desc: 'Siyah azrawear kutusunda antrenman öncesi sürpriz bir enerji. İçinden ne çıkacağını kapıyı açınca göreceksin.' }
];

AZRA.findProduct = id => AZRA.products.find(p => p.id === id) || AZRA.extras.find(p => p.id === id);
AZRA.catName = (gender, slug) => (AZRA.categories[gender].find(c => c.slug === slug) || {}).name || '';
