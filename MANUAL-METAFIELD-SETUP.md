# Manuel Metafield Ekleme

## Shopify Admin'de Metafield Ekleme

### Adım 1: Metafield Definition Oluştur

1. Shopify Admin → **Settings** → **Custom data**
2. **Products** seç
3. **Add definition** tıkla

#### Definition 1: Product Group Data
```
Name: SEO Variants Product Group Data
Namespace and key: seo_variants.product_group_data
Type: JSON
```

#### Definition 2: Style Settings
```
Name: SEO Variants Style Settings
Namespace and key: seo_variants.style_settings
Type: JSON
```

#### Definition 3: Custom CSS
```
Name: SEO Variants Custom CSS
Namespace and key: seo_variants.custom_css
Type: Single line text
```

### Adım 2: Product'a Metafield Ekle

1. **Products** → [Bir ürün seç]
2. **Metafields** sekmesi
3. Oluşturduğunuz definition'ları göreceksiniz

### Adım 3: Örnek Veri Ekle

#### product_group_data (JSON):
```json
{
  "options": [
    {
      "id": "color",
      "name": "Renk",
      "option_type": "button",
      "option_values": [
        {
          "id": "red",
          "name": "Kırmızı"
        },
        {
          "id": "blue",
          "name": "Mavi"
        }
      ]
    },
    {
      "id": "size",
      "name": "Beden",
      "option_type": "button",
      "option_values": [
        {
          "id": "small",
          "name": "Small"
        },
        {
          "id": "medium",
          "name": "Medium"
        },
        {
          "id": "large",
          "name": "Large"
        }
      ]
    }
  ],
  "variants": [
    {
      "shopify_id": "gid://shopify/Product/YOUR_PRODUCT_ID_1",
      "shopify_product_url": "product-red-small",
      "option_value_ids": ["red", "small"],
      "disabled": false
    },
    {
      "shopify_id": "gid://shopify/Product/YOUR_PRODUCT_ID_2",
      "shopify_product_url": "product-red-medium",
      "option_value_ids": ["red", "medium"],
      "disabled": false
    },
    {
      "shopify_id": "gid://shopify/Product/YOUR_PRODUCT_ID_3",
      "shopify_product_url": "product-blue-small",
      "option_value_ids": ["blue", "small"],
      "disabled": true
    }
  ]
}
```

**ÖNEMLİ:** `YOUR_PRODUCT_ID_X` yerine gerçek product ID'lerini yazın!

#### style_settings (JSON):
```json
{
  "redirectDisabledValues": false,
  "showSelectedOptionName": true,
  "disabledStyling": "grey_out",
  "enableImageCarousel": false,
  "imageCarouselLimit": 5
}
```

#### custom_css (Text):
```css
.seo-variants__button {
  border-radius: 8px;
  padding: 10px 20px;
}

.seo-variants__button.active {
  background-color: #000;
  color: #fff;
}

.seo-variants__button.inactive {
  opacity: 0.5;
  cursor: not-allowed;
}
```

## GraphQL ile Metafield Ekleme

Eğer programatik olarak eklemek isterseniz:

```graphql
mutation createProductMetafield {
  productUpdate(input: {
    id: "gid://shopify/Product/YOUR_PRODUCT_ID"
    metafields: [
      {
        namespace: "seo_variants"
        key: "product_group_data"
        type: "json"
        value: "{\"options\":[...],\"variants\":[...]}"
      }
    ]
  }) {
    product {
      id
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
    userErrors {
      field
      message
    }
  }
}
```

## Shopify CLI ile Metafield Ekleme

```bash
# Metafield definition oluştur
shopify metafield create \
  --namespace seo_variants \
  --key product_group_data \
  --type json \
  --owner-type product

# Metafield değeri ekle
shopify metafield set \
  --namespace seo_variants \
  --key product_group_data \
  --type json \
  --value '{"options":[],"variants":[]}' \
  --owner-id YOUR_PRODUCT_ID \
  --owner-type product
```

## Test Etme

### 1. Shopify Admin'de Kontrol
- Products → [Ürün] → Metafields
- "seo_variants" namespace'ini görüyor musunuz?

### 2. GraphQL'de Kontrol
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

### 3. Hydrogen'de Kontrol
- Test component'i ekleyin
- `seoVariantsMetafields` artık dolu olmalı

## Gerçek Product ID'leri Nasıl Bulunur?

### Yöntem 1: Shopify Admin URL
```
https://admin.shopify.com/store/YOUR_STORE/products/1234567890
                                                      ^^^^^^^^^^
                                                      Product ID
```

### Yöntem 2: GraphQL
```graphql
{
  products(first: 10) {
    edges {
      node {
        id
        handle
        title
      }
    }
  }
}
```

### Yöntem 3: Hydrogen Console
```javascript
// Product sayfasında
console.log(product.id);
// Output: gid://shopify/Product/1234567890
```

## Örnek: Tişört Mağazası

Diyelim ki 3 tişört ürününüz var:
- Kırmızı Small (ID: 111)
- Kırmızı Medium (ID: 222)
- Mavi Small (ID: 333)

Her üç ürüne de **aynı metafield'ı** ekleyin:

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
    },
    {
      "id": "size",
      "name": "Beden",
      "option_type": "button",
      "option_values": [
        { "id": "small", "name": "Small" },
        { "id": "medium", "name": "Medium" }
      ]
    }
  ],
  "variants": [
    {
      "shopify_id": "gid://shopify/Product/111",
      "shopify_product_url": "tshirt-red-small",
      "option_value_ids": ["red", "small"],
      "disabled": false
    },
    {
      "shopify_id": "gid://shopify/Product/222",
      "shopify_product_url": "tshirt-red-medium",
      "option_value_ids": ["red", "medium"],
      "disabled": false
    },
    {
      "shopify_id": "gid://shopify/Product/333",
      "shopify_product_url": "tshirt-blue-small",
      "option_value_ids": ["blue", "small"],
      "disabled": false
    }
  ]
}
```

Şimdi:
- Kırmızı Small ürününde → Mavi ve Medium butonları gösterilir
- Kırmızı Medium ürününde → Mavi ve Small butonları gösterilir
- Mavi Small ürününde → Kırmızı ve Medium butonları gösterilir

## Sorun Giderme

### "Invalid JSON" Hatası
- JSON validator kullanın: https://jsonlint.com/
- Tırnak işaretlerini kontrol edin
- Virgülleri kontrol edin

### "Product ID not found" Hatası
- Product ID'lerin doğru olduğundan emin olun
- `gid://shopify/Product/` prefix'i ekleyin

### "Metafield not showing" Hatası
- Namespace ve key doğru mu?
- Type JSON mi?
- GraphQL query'de alias var mı?

## Özet

1. ✅ Metafield definition oluştur
2. ✅ Product'a metafield ekle
3. ✅ Örnek veri gir
4. ✅ Test et
5. ✅ Native mode'u kullan
