# SEO Variants Troubleshooting

## Sorun: "No metafield data found"

### Neden Oldu?

GraphQL query'de iki tane `metafields` field'ı vardı ve ikincisinde alias yoktu. Bu GraphQL'de çakışmaya neden olur ve ikinci query çalışmaz.

### Çözüm

GraphQL query'de alias eklendi:

```graphql
# ❌ YANLIŞ (Önceki)
badges: metafields(identifiers: [...]) { ... }
metafields(identifiers: [...]) { ... }  # Çakışma!

# ✅ DOĞRU (Yeni)
badges: metafields(identifiers: [...]) { ... }
seoVariantsMetafields: metafields(identifiers: [...]) { ... }  # Alias ile
```

### Değişiklikler

1. **GraphQL Query** (`app/graphql/queries.ts`)
   - `metafields` → `seoVariantsMetafields` alias eklendi

2. **Component** (`app/sections/main-product/seo-product-variants.tsx`)
   - `productAny.seoVariantsMetafields` kullanılıyor
   - Fallback olarak `productAny.metafields` de kontrol ediliyor

## Debug Nasıl Yapılır?

### 1. Debug Mode'u Aç

Component ayarlarından "Debug Mode" switch'ini açın.

### 2. Console'u Kontrol Et

```javascript
=== SEO VARIANTS DEBUG START ===
Product ID (full): gid://shopify/Product/123456
Product ID (numeric): 123456
Product handle: my-product
Product object keys: [...]
Metafields type: object
Metafields is array: true
Metafields length: 3
All metafields: [...]
Badges metafield: [...]
=== SEO VARIANTS DEBUG END ===

SEO Variants: Found seoVariantsMetafields array: [...]
SEO Variants: Found metafield: { key: "product_group_data", value: "..." }
```

### 3. Kontrol Listesi

- ✅ `seoVariantsMetafields` array'i var mı?
- ✅ `product_group_data` key'i var mı?
- ✅ `value` dolu mu?
- ✅ `badges` metafield çalışıyor mu? (GraphQL'in çalıştığını doğrular)

## Metafield Nasıl Eklenir?

### Shopify Admin'de

1. Products → [Ürününüz] → Metafields
2. Add metafield:
   - Namespace: `seo_variants`
   - Key: `product_group_data`
   - Type: JSON
   - Value: (Product group JSON'u)

### Örnek JSON

```json
{
  "options": [
    {
      "id": "color",
      "name": "Renk",
      "option_type": "button",
      "option_values": [
        { "id": "red", "name": "Kırmızı" },
        { "id": "blue", "name": "Mavi" }
      ]
    }
  ],
  "variants": [
    {
      "shopify_id": "gid://shopify/Product/123456",
      "shopify_product_url": "product-handle",
      "option_value_ids": ["red"],
      "disabled": false
    }
  ]
}
```

## Geçici Çözüm: Legacy Script

Metafield'lar hazır değilse:

1. Component ayarlarından "Use Legacy Script" switch'ini açın
2. Bu, eski CDN script'ini yükler
3. `window.metafieldDataV3` kullanır

## Test Adımları

1. ✅ GraphQL codegen çalıştır: `npm run codegen`
2. ✅ Debug mode'u aç
3. ✅ Console'u kontrol et
4. ✅ Metafield'ları kontrol et
5. ✅ Gerekirse legacy script'i kullan

## Sık Karşılaşılan Hatalar

### 1. "Product group not found in array"

**Neden:** Metafield'da bu ürün yok.

**Çözüm:** Metafield JSON'unda bu ürünün `shopify_id`'si olmalı.

### 2. "Product not in group"

**Neden:** Single product group ama bu ürün içinde değil.

**Çözüm:** Metafield'ı kontrol edin, doğru ürün ID'si olmalı.

### 3. "Invalid product group data structure"

**Neden:** JSON formatı yanlış.

**Çözüm:** `options` ve `variants` array'leri olmalı.
