# SEO Variants - Gerçek Veri Kaynağı

## ❌ Yanlış Varsayımım

Ben "farklı bir API'den çekiliyor" dedim ama bu **yanlış**.

## ✅ Gerçek Durum

SEO Variants bir **Shopify App** ve veriyi **Shopify'ın kendi Metafields API'sinden** çekiyor.

### Shopify Admin'de Nasıl Görünür?

1. **Products** → [Bir ürün seç]
2. **Metafields** sekmesi
3. Şu metafield'ları göreceksiniz:

```
Namespace: seo_variants
Keys:
  - product_group_data (JSON)
  - style_settings (JSON)
  - custom_css (string)
```

### App Embed Nasıl Çalışır?

Shopify App, theme'e otomatik olarak şu kodu ekler:

```liquid
{% comment %} Shopify tarafından otomatik eklenir {% endcomment %}
<script>
  window.productId = {{ product.id }};
  window.metafieldDataV3 = {{ product.metafields.seo_variants.product_group_data | json }};
  window.metastyles = {{ product.metafields.seo_variants.style_settings | json }};
  window.metacss = "{{ product.metafields.seo_variants.custom_css }}";
</script>

<script src="https://cdn.shopify.com/extensions/.../seo-variants-unified.js" defer></script>
```

## Hydrogen'de Sorun

Hydrogen **Liquid kullanmıyor**, bu yüzden:
- ❌ App Embed çalışmıyor
- ❌ `window` değişkenleri set edilmiyor

## Çözüm: Storefront API

Hydrogen'de **Shopify Storefront API** kullanıyoruz:

```graphql
query {
  product(id: "gid://shopify/Product/123") {
    metafields(identifiers: [
      { namespace: "seo_variants", key: "product_group_data" }
    ]) {
      key
      value
    }
  }
}
```

Bu **aynı veri**, sadece farklı yoldan çekiliyor:
- **Liquid Theme:** App Embed → Liquid template → window
- **Hydrogen:** Storefront API → GraphQL → React props

## Veri Nereden Geliyor?

### 1. Shopify Admin'de Oluşturuluyor

SEO Variants App'in admin panelinde:
- Product grupları oluşturulur
- Variant kombinasyonları tanımlanır
- Style ayarları yapılır

### 2. Shopify Metafields'a Kaydediliyor

App, bu veriyi Shopify'ın **Metafields API**'sine kaydeder:

```javascript
// SEO Variants App (backend)
await shopify.api.rest.Metafield.create({
  product_id: 123456,
  namespace: "seo_variants",
  key: "product_group_data",
  value: JSON.stringify(productGroupData),
  type: "json"
});
```

### 3. Theme'de Kullanılıyor

**Liquid Theme:**
```liquid
{{ product.metafields.seo_variants.product_group_data }}
```

**Hydrogen:**
```graphql
product {
  metafields(identifiers: [
    { namespace: "seo_variants", key: "product_group_data" }
  ]) {
    value
  }
}
```

## Özel API Var mı?

**HAYIR!** SEO Variants'ın özel bir API'si yok.

Sadece:
1. **Shopify Admin API** - Metafield'ları yönetmek için (App tarafından)
2. **Shopify Storefront API** - Metafield'ları okumak için (Theme/Hydrogen tarafından)

## Bizim Oluşturduğumuz API

`app/routes/api.seo-variants.$productId.ts` dosyası:
- Bu **bizim oluşturduğumuz** bir endpoint
- Sadece **Hydrogen için** gerekli
- Storefront API'yi wrap ediyor
- Legacy script için `window` değişkenlerini hazırlıyor

**Amacı:**
```
Hydrogen Component
  ↓ (fetch)
/api/seo-variants/123
  ↓ (Storefront API)
Shopify Metafields
  ↓ (return)
{ metafieldDataV3, metastyles, metacss }
  ↓ (set to window)
window.metafieldDataV3 = ...
  ↓ (CDN script okur)
Variant Picker Render
```

## Özet

1. **Veri Kaynağı:** Shopify Metafields (Shopify'ın kendi database'i)
2. **Veriyi Kim Oluşturuyor:** SEO Variants App (Shopify Admin'de)
3. **Veriyi Kim Okuyor:** 
   - Liquid Theme: App Embed
   - Hydrogen: Storefront API (bizim GraphQL query'miz)
4. **Özel API:** Yok! Sadece Shopify'ın standart API'leri

## Nasıl Kontrol Ederiz?

### Shopify Admin'de

1. Products → [Ürün]
2. Metafields sekmesi
3. "seo_variants" namespace'ini ara

### GraphQL Explorer'da

```graphql
{
  product(id: "gid://shopify/Product/YOUR_PRODUCT_ID") {
    metafields(first: 10) {
      edges {
        node {
          namespace
          key
          value
        }
      }
    }
  }
}
```

### Hydrogen'de (Console)

```javascript
// Test component'inde göreceksiniz
console.log(product.seoVariantsMetafields);
```

## Sonuç

❌ **Yanlış:** "Farklı bir API'den çekiliyor"
✅ **Doğru:** "Shopify Metafields'dan çekiliyor (Shopify'ın kendi API'si)"

Bizim oluşturduğumuz `/api/seo-variants/:id` endpoint'i sadece:
- Legacy script için gerekli
- Storefront API'yi wrap ediyor
- `window` değişkenlerini hazırlıyor
