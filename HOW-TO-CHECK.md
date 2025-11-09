# SEO Variants - Nasıl Kontrol Edilir?

## 1. Shopify Admin'de Kontrol

### Adımlar:
1. Shopify Admin → **Products**
2. Herhangi bir ürünü seç
3. **Metafields** sekmesine git
4. "seo_variants" namespace'ini ara

### Göreceğiniz:
```
Namespace: seo_variants
Key: product_group_data
Type: JSON
Value: { "options": [...], "variants": [...] }
```

**Eğer görmüyorsanız:**
- SEO Variants App yüklü değil
- VEYA bu ürün için veri oluşturulmamış

## 2. Hydrogen'de Kontrol (Test Component)

### Adımlar:
1. Product sayfasına git (Weaverse editor)
2. **"🔍 Test Metafields"** component'ini ekle
3. Preview'da sayfayı aç
4. Component'in gösterdiği bilgilere bak

### Göreceğiniz:

#### Senaryo A: Metafield Var ✅
```json
seoVariantsMetafields: [
  {
    "key": "product_group_data",
    "namespace": "seo_variants",
    "value": "{\"options\":[...],\"variants\":[...]}"
  },
  {
    "key": "style_settings",
    "namespace": "seo_variants",
    "value": "{...}"
  }
]
```

**Sonuç:** Native mode çalışır!

#### Senaryo B: Metafield Yok ❌
```
seoVariantsMetafields: ❌ NOT FOUND
```

**Sonuç:** Legacy mode kullanmalısınız.

## 3. Console'da Kontrol

### Browser Console'u Aç

#### Test 1: Product Data
```javascript
// Hydrogen loader'dan gelen veri
console.log(window.__remixContext.state.loaderData);
```

#### Test 2: Window Variables (Legacy Mode)
```javascript
// Legacy script için
console.log(window.productId);
console.log(window.metafieldDataV3);
console.log(window.metastyles);
```

#### Test 3: API Endpoint
```javascript
// API'yi test et
fetch('/api/seo-variants/YOUR_PRODUCT_ID')
  .then(r => r.json())
  .then(console.log);
```

## 4. GraphQL Playground'da Kontrol

### Shopify Admin → Apps → Hydrogen

GraphQL query çalıştır:

```graphql
query testMetafields {
  product(id: "gid://shopify/Product/YOUR_PRODUCT_ID") {
    id
    handle
    title
    
    # Bizim eklediğimiz query
    seoVariantsMetafields: metafields(identifiers: [
      { namespace: "seo_variants", key: "product_group_data" }
      { namespace: "seo_variants", key: "style_settings" }
      { namespace: "seo_variants", key: "custom_css" }
    ]) {
      key
      namespace
      value
    }
    
    # Tüm metafield'ları görmek için
    allMetafields: metafields(first: 20) {
      edges {
        node {
          namespace
          key
          type
          value
        }
      }
    }
  }
}
```

### Beklenen Sonuç:

#### Eğer SEO Variants Var:
```json
{
  "data": {
    "product": {
      "seoVariantsMetafields": [
        {
          "key": "product_group_data",
          "namespace": "seo_variants",
          "value": "{...}"
        }
      ]
    }
  }
}
```

#### Eğer SEO Variants Yok:
```json
{
  "data": {
    "product": {
      "seoVariantsMetafields": []
    }
  }
}
```

## 5. Network Tab'da Kontrol

### Browser DevTools → Network

#### Native Mode:
- GraphQL request'i göreceksiniz
- Response'da `seoVariantsMetafields` olacak

#### Legacy Mode:
- `/api/seo-variants/123` request'i göreceksiniz
- CDN script request'i göreceksiniz

## Hangi Modu Kullanmalıyım?

### Karar Ağacı:

```
Shopify Admin'de metafield var mı?
├─ EVET ✅
│  └─ Native Mode kullan
│     - GraphQL query çalışıyor
│     - Daha hızlı ve modern
│     - "Use Legacy Script" KAPALI
│
└─ HAYIR ❌
   └─ Legacy Mode kullan
      - API + CDN script
      - App Embed'i simüle eder
      - "Use Legacy Script" AÇIK
```

## Troubleshooting

### "seoVariantsMetafields: ❌ NOT FOUND"

**Sebep 1:** GraphQL query çalışmıyor
- **Çözüm:** `npm run codegen` çalıştır

**Sebep 2:** Metafield yok
- **Çözüm:** Shopify Admin'de kontrol et

**Sebep 3:** GraphQL query'de alias yanlış
- **Çözüm:** `app/graphql/queries.ts` kontrol et

### "window.metafieldDataV3 undefined"

**Sebep 1:** Legacy mode açık değil
- **Çözüm:** "Use Legacy Script" switch'ini aç

**Sebep 2:** API çalışmıyor
- **Çözüm:** `/api/seo-variants/:id` endpoint'ini test et

**Sebep 3:** Metafield yok
- **Çözüm:** Shopify Admin'de metafield ekle

### "Product group not found"

**Sebep:** Metafield'da bu ürün yok
- **Çözüm:** SEO Variants App'te bu ürünü gruba ekle

## Özet Checklist

- [ ] Shopify Admin'de metafield var mı?
- [ ] GraphQL query çalışıyor mu?
- [ ] Test component ne gösteriyor?
- [ ] Console'da hata var mı?
- [ ] Hangi modu kullanmalıyım?
- [ ] Legacy mode için API çalışıyor mu?
- [ ] Native mode için GraphQL çalışıyor mu?
