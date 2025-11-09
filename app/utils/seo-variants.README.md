# SEO Variants for Hydrogen

TypeScript/React uyumlu SEO Variants kütüphanesi.

## Dosyalar

- `app/utils/seo-variants.ts` - Ana kütüphane (TypeScript class)
- `app/hooks/useSEOVariants.ts` - React hook
- `app/components/SEOVariantPicker.tsx` - Hazır component
- `app/sections/main-product/seo-product-variants.tsx` - Weaverse section

## Kurulum ve Test

### 1. GraphQL Query Güncellemesi

`app/graphql/queries.ts` dosyasında metafield'lar zaten eklendi ✅

### 2. Debug Modu

Component'te "Debug Mode" switch'ini açın. Bu şunları gösterir:
- Tüm metafield'ları console'da listeler
- Metafield bulunamazsa ekranda bilgi mesajı gösterir
- Hangi metafield'ların mevcut olduğunu gösterir

### 3. Legacy Script Fallback

Eğer metafield'lar henüz hazır değilse:
- Component ayarlarından "Use Legacy Script" switch'ini açın
- Bu, eski CDN script'ini yükler (geçici çözüm)
- Metafield'lar hazır olunca bu switch'i kapatabilirsiniz

## Kullanım

### 1. Metafield Yapısı

Product'ta şu metafield'lar olmalı:

```
namespace: "seo_variants"
keys:
  - "product_group_data" (JSON)
  - "style_settings" (JSON, opsiyonel)
  - "custom_css" (string, opsiyonel)
```

### 2. Component Kullanımı

```tsx
import { SEOVariantPicker } from '~/components/SEOVariantPicker';

<SEOVariantPicker
  productId="123456"
  productGroup={productGroupData}
  styleSettings={{
    redirectDisabledValues: false,
    enableImageCarousel: true,
    imageCarouselLimit: 5,
  }}
  customCSS=".seo-variants__button { border-radius: 8px; }"
  debug={false}
/>
```

### 3. Hook Kullanımı

```tsx
import { useSEOVariants } from '~/hooks/useSEOVariants';

function MyComponent() {
  const containerRef = useSEOVariants({
    productId: "123456",
    productGroup: productGroupData,
    styleSettings: {},
    debug: false,
  });

  return <div ref={containerRef} />;
}
```

### 4. Direkt Class Kullanımı

```tsx
import { SEOVariants } from '~/utils/seo-variants';

const instance = new SEOVariants(
  productId,
  productGroup,
  styleSettings,
  debug
);

instance.render('#variant-picker-content');
```

## Özellikler

- ✅ TypeScript desteği
- ✅ React/Hydrogen uyumlu
- ✅ SSR uyumlu
- ✅ Button, Image, Color Swatch, Dropdown tipleri
- ✅ Carousel desteği
- ✅ Disabled variant yönetimi
- ✅ Custom CSS injection
- ✅ Debug modu

## GraphQL Query

Product query'sine şu metafield'ları ekleyin:

```graphql
metafields(identifiers: [
  { namespace: "seo_variants", key: "product_group_data" }
  { namespace: "seo_variants", key: "style_settings" }
  { namespace: "seo_variants", key: "custom_css" }
]) {
  key
  namespace
  value
}
```


## Troubleshooting

### "No metafield data found" Hatası

1. **Debug Mode'u açın** - Console'da hangi metafield'ların geldiğini göreceksiniz
2. **Metafield'ları kontrol edin:**
   ```
   namespace: "seo_variants"
   key: "product_group_data"
   ```
3. **GraphQL query'yi kontrol edin** - `npm run codegen` çalıştırın
4. **Geçici çözüm:** "Use Legacy Script" switch'ini açın

### Console'da Göreceğiniz Debug Bilgileri

```
SEO Variants: All metafields: [...]
SEO Variants: Product ID: 123456
SEO Variants: Product object keys: [...]
SEO Variants: Found metafield: {...}
```

### Metafield Veri Yapısı

```json
{
  "options": [
    {
      "id": "option1",
      "name": "Size",
      "option_type": "button",
      "option_values": [
        {
          "id": "value1",
          "name": "Small"
        }
      ]
    }
  ],
  "variants": [
    {
      "shopify_id": "gid://shopify/Product/123456",
      "shopify_product_url": "product-handle",
      "option_value_ids": ["value1"],
      "disabled": false
    }
  ]
}
```

## İki Mod

### 1. Yeni Hydrogen Modu (Önerilen)
- TypeScript/React native
- SSR uyumlu
- Daha hızlı
- Metafield'lardan veri çeker

### 2. Legacy Script Modu (Fallback)
- Eski CDN script'ini kullanır
- window.metafieldDataV3'ten veri çeker
- Geçici çözüm olarak kullanılabilir
