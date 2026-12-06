"""Askıdaki kıyafetleri siteye hazırlar.

Kaynak: Azrawebmodeller/Askıda - 6 Ürün Ön ve Yan/
    Ön/<sıra> <Renk> <Ürün adı> - Ön.png
    Yan/<sıra> <Renk> <Ürün adı> - Yan.png
Ürün adı js/data.js içindeki adla aynı olmalı (ör. "02 Mavi Fermuarlı Hoodie - Ön.png").

Çalıştırma (proje klasöründe):  python araclar/askiyi-guncelle.py
- Ön ve yan görsel aynı kutudan kırpılır (kanca ikisinde de tam aynı yerde kalır),
  tam çözünürlükte WebP olarak assets/rack/ içine yazılır.
- js/rack.js bu klasördeki kıyafetlerle yeniden oluşturulur (sıra: dosya adındaki numara).
"""
import os, re, json, unicodedata
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'Azrawebmodeller', 'Askıda - 6 Ürün Ön ve Yan')
OUT = os.path.join(ROOT, 'assets', 'rack')
n = lambda s: unicodedata.normalize('NFC', s).strip().casefold()
COLORS = {'sarı': 'sari', 'kırmızı': 'kirmizi', 'mavi': 'mavi', 'siyah': 'siyah', 'pembe': 'pembe', 'beyaz': 'beyaz', 'gri': 'gri'}

data_js = open(os.path.join(ROOT, 'js', 'data.js'), encoding='utf-8').read()
PRODUCTS = {n(name): pid for pid, name in re.findall(r"id: '(\w+)'.*?name: '([^']+)'", data_js)}

def opaque(im):
    return im.getchannel('A').point(lambda v: 255 if v > 40 else 0)

def find(folder, prefix, word):
    for f in os.listdir(folder):
        stem = n(os.path.splitext(f)[0])
        if stem.startswith(prefix) and stem.endswith(word): return os.path.join(folder, f)

os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))   # eski askı görsellerini temizle
items = []
ondir, yandir = os.path.join(SRC, 'Ön'), os.path.join(SRC, 'Yan')
for f in sorted(os.listdir(ondir)):
    m = re.match(r'^(\d+)\s+(\S+)\s+(.+?)\s*-\s*ön$', n(os.path.splitext(f)[0]))
    if not m: print('Atlandı (ad biçimi):', f); continue
    num, color_word, name = m.groups()
    color, pid = COLORS.get(color_word), PRODUCTS.get(name)
    if not color or not pid: print('Atlandı (renk/ürün bulunamadı):', f); continue
    side_path = find(yandir, num + ' ', 'yan')
    front = Image.open(os.path.join(ondir, f)).convert('RGBA')
    side = Image.open(side_path).convert('RGBA') if side_path else None
    W = front.width; cx = W / 2                      # kancalar tuvalin ortasında
    boxes = [opaque(front).getbbox()] + ([opaque(side).getbbox()] if side else [])
    half = max(max(cx - b[0], b[2] - cx) for b in boxes) + 4
    box = (round(cx - half), max(0, min(b[1] for b in boxes) - 2), round(cx + half), min(front.height, max(b[3] for b in boxes) + 2))
    base = f'{pid}-{color}'
    front.crop(box).save(os.path.join(OUT, base + '-on.webp'), 'WEBP', quality=92, method=6)
    e = {'product': pid, 'color': color, 'image': f'assets/rack/{base}-on.webp', 'w': round((box[2] - box[0]) / W, 3)}
    if side:
        side.crop(box).save(os.path.join(OUT, base + '-yan.webp'), 'WEBP', quality=92, method=6)
        sb = boxes[1]
        e['side'] = f'assets/rack/{base}-yan.webp'
        e['sw'] = round((sb[2] - sb[0]) / W, 3)          # yandan görünen genişlik
    items.append(e)
    print(f, '->', base, '(yan var)' if side else '(yan yok)')

js = '''/* ==========================================================
   azrawear — KIYAFET ASKISI (otomatik oluşturuldu)
   Kaynak: Azrawebmodeller/Askıda - 6 Ürün Ön ve Yan/ (Ön ve Yan klasörleri)
   Görselleri değiştirdikten sonra şunu çalıştırın:
       python araclar/askiyi-guncelle.py
   Askı kadın ve erkek ana sayfasında aynıdır (all).
   ========================================================== */
window.AZRA_RACK = ''' + json.dumps({'all': items}, ensure_ascii=False, indent=2) + ';\n'
open(os.path.join(ROOT, 'js', 'rack.js'), 'w', encoding='utf-8').write(js)
print(len(items), 'kıyafet askıda')
