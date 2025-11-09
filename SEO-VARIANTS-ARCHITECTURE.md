# SEO Variants Architecture

## ✅ Görüşünüz Tamamen Doğru!

SEO Variants uygulaması **Shopify App Embed** olarak çalışıyor ve backend'den veriyi çekip `window` object'ine implemente ediyor.

## Nasıl Çalışıyor?

### 1. Shopify App Embed (Backend)

App Embed, Shopify'ın theme'e otomatik olarak eklediği bir script bloğu. Bu blok:

```liquid
<!-- Shopify tarafından otomatik eklenir -->
<script>
  window.productId = {{ product.id }};
  window.metafieldDataV3 = {{ product.metafields.seo_variants.product_group_data | json }};
  window.metastyles = {{ product.metafields.seo_variants.style_settings | json }};
  window.metacss = "{{ product.metafields.seo_variants.custom_css }}";
</script>
```

### 2. CDN Script (Frontend)

CDN'den yüklenen script bu değişkenleri okur:

```javascript
// https://cdn.shopify.com/.../seo-variants-unified.js
const productId = window.productId;
const metafieldData = window.metafieldDataV3;
const metastyles = window.metastyles;
const metacss = window.metacss;
```

## Hydrogen'de Sorun

Hydrogen **headless** bir framework, yani Shopify'ın Liquid theme engine'ini kullanmıyor. Bu yüzden:

❌ App Embed çalışmıyor
❌ `window.metafieldDataV3` set edilmiyor
❌ Script veriyi bulamıyor

## Çözümler

### Çözüm 1: Legacy Script + API (Şu Anki)

```typescript
// Component
if (useLegacyScript) {
  // 1. window.productId set et
  window.productId = numericId;
  
  // 2. API'den veriyi çek
  fetch(`/api/seo-variants/${numericId}`)
    .then(data => {
      // 3. window değişkenlerini set et
      window.metafieldDataV3 = data.metafieldDataV3;
      window.metastyles = data.metastyles;
      window.metacss = data.metacss;
    });
  
  // 4. CDN script'i yükle
  <script src="https://cdn.shopify.com/.../seo-variants-unified.js" />
}
```

**API Endpoint:** `app/routes/api.seo-variants.$productId.ts`
- Storefront API'den metafield'ları çeker
- CDN script'in beklediği formatta döner

### Çözüm 2: Native Hydrogen (Yeni)

```typescript
// GraphQL'den direkt çek
const { product } = useLoaderData();

// TypeScript class ile render et
<SEOVariantPicker
  productId={numericId}
  productGroup={metafieldData}
  styleSettings={metastyles}
  customCSS={metacss}
/>
```

**Avantajlar:**
- ✅ SSR uyumlu
- ✅ TypeScript type safety
- ✅ Daha hızlı (CDN script yok)
- ✅ Daha kontrollü

**Dezavantajlar:**
- ❌ GraphQL query'de metafield olmalı
- ❌ Shopify Admin'de metafield set edilmeli

## Veri Akışı

### App Embed Modu (Liquid Theme)
```
Shopify Backend
  ↓ (Liquid template)
window.metafieldDataV3
  ↓ (CDN script okur)
Variant Picker Render
```

### Hydrogen Legacy Modu
```
Hydrogen Component
  ↓ (API call)
/api/seo-variants/:id
  ↓ (Storefront API)
Shopify Metafields
  ↓ (window'a set et)
window.metafieldDataV3
  ↓ (CDN script okur)
Variant Picker Render
```

### Hydrogen Native Modu
```
Hydrogen Loader
  ↓ (GraphQL query)
Shopify Metafields
  ↓ (React props)
SEOVariantPicker Component
  ↓ (TypeScript class)
Variant Picker Render
```

## Kullanım

### 1. Legacy Mode (Hemen Çalışır)

Component ayarlarından:
- ✅ "Use Legacy Script" switch'ini aç

Bu mod:
- API'den veriyi çeker
- `window` değişkenlerini set eder
- CDN script'i yükler
- Eski mantıkla çalışır

### 2. Native Mode (Metafield Gerekli)

Shopify Admin'de metafield ekle:
```
namespace: seo_variants
key: product_group_data
type: JSON
```

Component ayarlarından:
- ❌ "Use Legacy Script" kapalı

Bu mod:
- GraphQL'den veriyi çeker
- TypeScript class kullanır
- Daha modern ve hızlı

## Dosya Yapısı

```
app/
├── routes/
│   └── api.seo-variants.$productId.ts    # API endpoint (Legacy mode için)
├── sections/
│   └── main-product/
│       └── seo-product-variants.tsx      # Ana component
├── components/
│   └── SEOVariantPicker.tsx              # React component (Native mode)
├── hooks/
│   └── useSEOVariants.ts                 # React hook
└── utils/
    └── seo-variants.ts                   # TypeScript class (Core logic)
```

## Test

### Legacy Mode Test
1. "Use Legacy Script" aç
2. Console'da kontrol et:
   ```javascript
   window.productId          // Set edildi mi?
   window.metafieldDataV3    // API'den geldi mi?
   ```
3. Variant picker render oldu mu?

### Native Mode Test
1. "Use Legacy Script" kapat
2. "🔍 Test Metafields" component'ini ekle
3. `seoVariantsMetafields` var mı kontrol et
4. Variant picker render oldu mu?

## Sonuç

✅ **Görüşünüz 100% doğru!**

SEO Variants:
- Backend'den veri çekiyor (Shopify metafields)
- `window.metafieldDataV3` değişkenine implemente ediyor
- CDN script bu değişkeni okuyor

Hydrogen'de bu akışı iki şekilde çözüyoruz:
1. **Legacy:** API + window değişkenleri + CDN script
2. **Native:** GraphQL + TypeScript class + React
