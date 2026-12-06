# azrawear web sitesi

## Çalıştırma
Klasörde bir terminal açıp şu komutu çalıştırın, ardından tarayıcıda http://localhost:5173 adresini açın:

```
python -m http.server 5173
```

## Askıdaki kıyafetleri değiştirme
Askıda yalnızca `Azrawebmodeller/Askıda - 6 Ürün Ön ve Yan/` klasöründeki kıyafetler durur:
- `Ön/02 Mavi Fermuarlı Hoodie - Ön.png` ve `Yan/02 Mavi Fermuarlı Hoodie - Yan.png` gibi
  (numara = askıdaki sıra, renk ve ürün adı js/data.js'teki adla aynı).
- Kıyafet yandan durur, üzerine gelince ön görseline döner. Askı kadın ve erkek sayfasında aynıdır.

Görselleri ekleyip çıkardıktan sonra proje klasöründe şunu çalıştırın:

```
python araclar/askiyi-guncelle.py
```

## Ürün görselleri
Ürün fotoğrafları `assets/products/` klasöründedir (`Azrawebmodeller/.../Oluşturulacaklar` çekimlerinden 800×1200 WebP olarak üretildi).
Dosya adı düzeni: `<ön ek>-<renk>.webp` (ör. `w-hoodie1-pembe.webp`), arka görsel için `-back` (ör. `m-hoodie2-gri-back.webp`).
Ürünler `js/data.js` içinde `photo: 'w-hoodie1'` ile bu dosyalara bağlanır. Kadın renkleri: siyah, pembe, sarı, mavi, kırmızı; erkek: siyah, beyaz, gri, mavi, kırmızı.

## Önemli
Bu sürüm bir ön yüz prototipidir. Üyelik, sepet ve siparişler tarayıcıda (localStorage) saklanır. Gerçek ödeme alınmaz.
Canlıya almadan önce bir sunucu ve veritabanı (üyelik/sipariş) ile iyzico, PayTR gibi bir ödeme altyapısı bağlanmalıdır.
