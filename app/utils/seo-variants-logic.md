# SEO Variants Mantık Akışı

## 1. Component Seviyesi (seo-product-variants.tsx)

### Adım 1: Metafield'dan Veri Çekme
```typescript
const seoVariantsMetafield = productAny.metafields?.find(
  (mf: any) => mf?.namespace === "seo_variants" && mf?.key === "product_group_data"
);
```

### Adım 2: Product Group Bulma
```typescript
const parsed = JSON.parse(seoVariantsMetafield.value);

if (Array.isArray(parsed)) {
  // Birden fazla product group varsa, bu ürünü içeren grubu bul
  productGroup = parsed.find((pg: any) => 
    pg.variants?.some((v: any) => v.shopify_id === product.id)
  );
} else {
  // Tek product group ise direkt kullan
  productGroup = parsed;
}
```

**Örnek Veri Yapısı:**
```json
[
  {
    "options": [
      { "id": "color", "name": "Renk", "option_values": [...] },
      { "id": "size", "name": "Beden", "option_values": [...] }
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
        "disabled": true
      }
    ]
  }
]
```

## 2. Class Seviyesi (seo-variants.ts)

### Constructor'da Active Variant Bulma
```typescript
constructor(productId: string, productGroup: ProductGroup, ...) {
  // 1. Active variant'ı bul (şu anda görüntülenen ürün)
  const activeVariant = productGroup.variants.find(
    v => v.shopify_id === `gid://shopify/Product/${productId}`
  );
  
  if (!activeVariant) {
    throw new Error('Active variant not found');
  }
  
  this.activeVariant = activeVariant;
  
  // 2. Disabled değerleri hesapla
  this.filteredDisabledValues = this.calculateDisabledValues();
}
```

### Disabled Values Hesaplama
```typescript
private calculateDisabledValues(): (string | number)[] {
  // 1. Inactive kombinasyonları bul
  const inactiveCombinations = this.productGroup.variants.filter(
    v => v.disabled || !v.shopify_product_url || !v.shopify_id
  );

  if (!inactiveCombinations.length) return [];

  const activeValueIds = this.activeVariant.option_value_ids.map(id => 
    this.normalizeId(id)
  );

  // 2. Tek seçenek varsa (örn: sadece renk)
  if (this.productGroup.options.length === 1) {
    // Tüm disabled value'ları döndür
    return [...new Set(inactiveCombinations.flatMap(v => 
      v.option_value_ids.map(id => this.normalizeId(id))
    ))];
  }

  // 3. Birden fazla seçenek varsa (örn: renk + beden)
  // Sadece 1 fark olan disabled kombinasyonları bul
  const matchingDisabled = inactiveCombinations.filter(ic => {
    const ids = ic.option_value_ids.map(id => this.normalizeId(id));
    const diff = ids.filter(id => !activeValueIds.includes(id));
    // Sadece 1 değer farklıysa (örn: aynı renk, farklı beden)
    return diff.length === 1 && ids.length === activeValueIds.length;
  });

  // Farklı olan değerleri döndür
  return [...new Set(matchingDisabled.flatMap(v =>
    v.option_value_ids
      .filter(id => !activeValueIds.includes(this.normalizeId(id)))
      .map(id => this.normalizeId(id))
  ))];
}
```

## 3. Gerçek Dünya Örneği

### Senaryo: Tişört Mağazası

**Mevcut Durum:**
- Kullanıcı "Kırmızı-Medium" ürününde
- productId = 222

**Veri:**
```javascript
productGroup = {
  options: [
    { id: "color", name: "Renk", option_values: [
      { id: "red", name: "Kırmızı" },
      { id: "blue", name: "Mavi" }
    ]},
    { id: "size", name: "Beden", option_values: [
      { id: "small", name: "Small" },
      { id: "medium", name: "Medium" },
      { id: "large", name: "Large" }
    ]}
  ],
  variants: [
    { shopify_id: "gid://shopify/Product/111", option_value_ids: ["red", "small"], disabled: false },
    { shopify_id: "gid://shopify/Product/222", option_value_ids: ["red", "medium"], disabled: false },
    { shopify_id: "gid://shopify/Product/333", option_value_ids: ["red", "large"], disabled: true },
    { shopify_id: "gid://shopify/Product/444", option_value_ids: ["blue", "small"], disabled: false },
    { shopify_id: "gid://shopify/Product/555", option_value_ids: ["blue", "medium"], disabled: true },
    { shopify_id: "gid://shopify/Product/666", option_value_ids: ["blue", "large"], disabled: false }
  ]
}
```

**Hesaplama:**

1. **Active Variant:**
   ```javascript
   activeVariant = { 
     shopify_id: "gid://shopify/Product/222",
     option_value_ids: ["red", "medium"]
   }
   ```

2. **Inactive Combinations:**
   ```javascript
   inactiveCombinations = [
     { shopify_id: "gid://shopify/Product/333", option_value_ids: ["red", "large"] },
     { shopify_id: "gid://shopify/Product/555", option_value_ids: ["blue", "medium"] }
   ]
   ```

3. **Matching Disabled (1 fark olanlar):**
   - Kırmızı-Large: ["red", "large"] vs ["red", "medium"] → 1 fark (large) ✅
   - Mavi-Medium: ["blue", "medium"] vs ["red", "medium"] → 1 fark (blue) ✅

4. **Filtered Disabled Values:**
   ```javascript
   filteredDisabledValues = ["large", "blue"]
   ```

**Sonuç UI'da:**
- ✅ Kırmızı: Seçili (active)
- ❌ Mavi: Gri/Disabled (stokta yok)
- ✅ Small: Tıklanabilir
- ✅ Medium: Seçili (active)
- ❌ Large: Gri/Disabled (stokta yok)

## 4. Kod Akışı Özeti

```
1. Component Mount
   ↓
2. Metafield'dan veri çek
   ↓
3. Product Group bul (array ise ara)
   ↓
4. SEOVariants class'ı oluştur
   ↓
5. Constructor'da:
   - Active variant bul
   - Disabled values hesapla
   ↓
6. render() ile UI oluştur
   ↓
7. Her option için:
   - Active mi?
   - Disabled mi?
   - Duruma göre class ekle
```

## 5. Nerede Uygulandı?

### ✅ Component (seo-product-variants.tsx)
- **Satır 138-185:** Product group bulma (array veya single object)
- **Satır 140-145:** Array içinde arama
- **Satır 147-165:** Single object kontrolü

### ✅ Class (seo-variants.ts)
- **Satır 60-73:** Active variant bulma (constructor)
- **Satır 102-132:** Disabled values hesaplama (calculateDisabledValues)
- **Satır 104-106:** Inactive combinations filtreleme

### ✅ Rendering (seo-variants.ts)
- **Satır 150-160:** Her option için disabled kontrolü
- **Satır 200-210:** Button rendering ile disabled class ekleme
- **Satır 250-260:** Swatch rendering ile inactive class ekleme
