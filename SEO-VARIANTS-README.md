# SEO Variants for Hydrogen - Komple Rehber

## 📚 Dökümanlar

1. **SEO-VARIANTS-ARCHITECTURE.md** - Mimari ve veri akışı
2. **REAL-DATA-SOURCE.md** - Gerçek veri kaynağı açıklaması
3. **HOW-TO-CHECK.md** - Kontrol ve test rehberi
4. **MANUAL-METAFIELD-SETUP.md** - Manuel metafield ekleme
5. **TROUBLESHOOTING.md** - Sorun giderme
6. **app/utils/seo-variants-logic.md** - Kod mantığı detayları

## 🚀 Hızlı Başlangıç

### Adım 1: Durumu Kontrol Et

Product sayfanıza **"🔍 Test Metafields"** component'ini ekleyin.

#### Eğer `seoVariantsMetafields` VAR ise:
```
✅ Native Mode kullanın
- "Use Legacy Script" KAPALI
- GraphQL'den direkt çeker
- Daha hızlı
```

#### Eğer `seoVariantsMetafields` YOK ise:
```
✅ Legacy Mode kullanın
- "Use Legacy Script" AÇIK
- API + CDN script
- App Embed simülasyonu
```

### Adım 2: Component'i Ekle

Weaverse editor'da:
1. Product sayfasını aç
2. **"SEO Product Variants"** component'ini ekle
3. Ayarları yap:
   - Debug Mode: Açık (test için)
   - Use Legacy Script: Duruma göre

### Adım 3: Test Et

Browser'da:
1. Product sayfasını aç
2. Console'u kontrol et
3. Variant picker görünüyor mu?

## 🎯 İki Mod

### Native Mode (Önerilen)

**Ne zaman kullanılır:**
- Shopify Admin'de metafield var
- GraphQL query çalışıyor
- Modern ve hızlı çözüm istiyorsunuz

**Nasıl çalışır:**
```
GraphQL Query
  ↓
Shopify Metafields
  ↓
React Props
  ↓
TypeScript Class
  ↓
Variant Picker
```

**Dosyalar:**
- `app/utils/seo-variants.ts` - Core logic
- `app/hooks/useSEOVariants.ts` - React hook
- `app/components/SEOVariantPicker.tsx` - Component

### Legacy Mode (Fallback)

**Ne zaman kullanılır:**
- Metafield yok
- App Embed çalışmıyor
- Hızlı çözüm gerekiyor

**Nasıl çalışır:**
```
Component
  ↓
API Call (/api/seo-variants/:id)
  ↓
Storefront API
  ↓
window.metafieldDataV3 = ...
  ↓
CDN Script
  ↓
Variant Picker
```

**Dosyalar:**
- `app/routes/api.seo-variants.$productId.ts` - API endpoint
- CDN Script (external)

## 📦 Dosya Yapısı

```
app/
├── routes/
│   └── api.seo-variants.$productId.ts    # API endpoint (Legacy)
├── sections/
│   ├── main-product/
│   │   └── seo-product-variants.tsx      # Ana component
│   └── test-metafields.tsx               # Debug component
├── components/
│   └── SEOVariantPicker.tsx              # React component (Native)
├── hooks/
│   └── useSEOVariants.ts                 # React hook
├── utils/
│   └── seo-variants.ts                   # TypeScript class
└── graphql/
    └── queries.ts                        # GraphQL queries

Dökümanlar/
├── SEO-VARIANTS-ARCHITECTURE.md          # Mimari
├── REAL-DATA-SOURCE.md                   # Veri kaynağı
├── HOW-TO-CHECK.md                       # Test rehberi
├── MANUAL-METAFIELD-SETUP.md             # Metafield ekleme
└── TROUBLESHOOTING.md                    # Sorun giderme
```

## 🔧 Kurulum

### 1. GraphQL Query Ekle

✅ Zaten eklendi: `app/graphql/queries.ts`

```graphql
seoVariantsMetafields: metafields(identifiers: [
  { namespace: "seo_variants", key: "product_group_data" }
  { namespace: "seo_variants", key: "style_settings" }
  { namespace: "seo_variants", key: "custom_css" }
]) {
  key
  namespace
  value
}
```

### 2. Type Generation

```bash
npm run codegen
```

### 3. Component Ekle

Weaverse editor'da component'i ekleyin.

## 🧪 Test

### Test Component ile

1. "🔍 Test Metafields" component'ini ekle
2. Şunları kontrol et:
   - `seoVariantsMetafields` var mı?
   - `badges` var mı? (GraphQL test)
   - Product keys neler?

### Console ile

```javascript
// Native mode test
console.log(product.seoVariantsMetafields);

// Legacy mode test
console.log(window.metafieldDataV3);
console.log(window.productId);

// API test
fetch('/api/seo-variants/123')
  .then(r => r.json())
  .then(console.log);
```

### GraphQL ile

```graphql
{
  product(id: "gid://shopify/Product/YOUR_ID") {
    seoVariantsMetafields: metafields(identifiers: [
      { namespace: "seo_variants", key: "product_group_data" }
    ]) {
      key
      value
    }
  }
}
```

## 📝 Metafield Ekleme

### Yöntem 1: SEO Variants App

Eğer app yüklüyse:
1. Shopify Admin → Apps → SEO Variants
2. Product grupları oluştur
3. Otomatik metafield oluşturulur

### Yöntem 2: Manuel

Detaylı rehber: **MANUAL-METAFIELD-SETUP.md**

Kısaca:
1. Settings → Custom data → Products
2. Definition oluştur: `seo_variants.product_group_data`
3. Product'a metafield ekle
4. JSON veri gir

## 🐛 Sorun Giderme

### "No metafield data found"

**Kontrol:**
1. Test component ne gösteriyor?
2. Shopify Admin'de metafield var mı?
3. GraphQL query çalışıyor mu?

**Çözüm:**
- Metafield yoksa: Manuel ekle veya Legacy mode kullan
- GraphQL çalışmıyorsa: `npm run codegen`
- Legacy mode: "Use Legacy Script" aç

### "Product group not found"

**Kontrol:**
1. Metafield'da bu product ID var mı?
2. Product ID doğru mu?

**Çözüm:**
- Metafield'ı güncelle
- Doğru product ID'yi ekle

### "window.metafieldDataV3 undefined"

**Kontrol:**
1. Legacy mode açık mı?
2. API çalışıyor mu?
3. Script yüklendi mi?

**Çözüm:**
- "Use Legacy Script" aç
- Console'da API response kontrol et
- Network tab'da script yüklendiğini kontrol et

## 💡 İpuçları

### Performance

- Native mode daha hızlı (CDN script yok)
- Legacy mode daha uyumlu (App Embed simülasyonu)

### SEO

- Her variant ayrı URL (SEO friendly)
- Canonical tags otomatik
- Structured data desteği

### Styling

- Custom CSS metafield kullanın
- Style settings ile kontrol edin
- Tailwind classes ekleyebilirsiniz

## 📖 Daha Fazla Bilgi

- **Mimari:** SEO-VARIANTS-ARCHITECTURE.md
- **Veri Kaynağı:** REAL-DATA-SOURCE.md
- **Test:** HOW-TO-CHECK.md
- **Metafield:** MANUAL-METAFIELD-SETUP.md
- **Sorun Giderme:** TROUBLESHOOTING.md
- **Kod Mantığı:** app/utils/seo-variants-logic.md

## 🤝 Destek

Sorun mu yaşıyorsunuz?

1. Test component'i ekleyin
2. Console çıktısını kontrol edin
3. Dökümanları okuyun
4. Debug mode'u açın

## 📊 Özet

| Özellik | Native Mode | Legacy Mode |
|---------|-------------|-------------|
| Hız | ⚡ Hızlı | 🐢 Yavaş |
| Kurulum | 🔧 Metafield gerekli | ✅ Hemen çalışır |
| SSR | ✅ Uyumlu | ⚠️ Client-side |
| TypeScript | ✅ Full support | ❌ window any |
| Bakım | ✅ Kolay | ⚠️ CDN'e bağımlı |

**Öneri:** Native mode kullanın, metafield yoksa Legacy mode ile başlayın.
