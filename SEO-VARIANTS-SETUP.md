# SEO Variants - Simple Integration Setup

## ✅ Tamamlanan Adımlar

1. ✅ Product query'de SEO Variants metafield'ları eklendi (`app/graphql/queries.ts`)
2. ✅ Metafield namespace düzeltildi (`seo_variants_app`)
3. ✅ Product loader'da metafield'lar parse ediliyor
4. ✅ Product sayfasına container ve script tag'leri eklendi
5. ✅ Base CSS dosyası oluşturuldu (`public/seo-variants.css`)

## 📋 Yapılması Gerekenler

### 1. SEO Variants Desteğinden Metafield Erişimi İste

SEO Variants destek ekibine ulaşın ve şunu isteyin:

> "Merhaba, Hydrogen projemde SEO Variants kullanıyorum. `seo_variants_app` namespace'i için Storefront API erişimi açmanızı rica ediyorum."

Bu olmadan metafield'lar boş dönecektir.

### 2. JavaScript Dosyasını Edinin

**ÖNEMLİ:** Şu anda `public/seo-variants-unified.js` dosyası bir **placeholder** (yer tutucu). Bu dosya entegrasyonun çalıştığını test etmek için basit bir mesaj gösterir, ama gerçek variant picker'ı göstermez.

SEO Variants'tan gerçek `seo-variants-unified.js` dosyasını almanız gerekiyor:

#### Seçenek A: SEO Variants'tan Dosyayı İsteyin (ÖNERİLEN)

SEO Variants destek ekibine:
> "Hydrogen entegrasyonu için `seo-variants-unified.js` dosyasını gönderebilir misiniz?"

Dosyayı aldıktan sonra:
```bash
# Dosyayı public klasörüne kopyalayın (placeholder'ın üzerine yazacak)
cp seo-variants-unified.js public/
```

#### Seçenek B: CDN URL'si Kullanın

Eğer SEO Variants bir CDN URL'si sağlarsa:

`app/routes/products/product.tsx` dosyasında şu satırı:
```tsx
<script src="/seo-variants-unified.js" defer />
```

Şununla değiştirin:
```tsx
<script src="https://cdn.seo-variants.app/v1.0.0/seo-variants-unified.js" defer />
```

### 3. Test Edin

Development server'ı başlatın:
```bash
npm run dev
```

Bir product sayfasına gidin ve tarayıcı console'unu açın:

#### Placeholder Script ile Test (Şu Anki Durum)

Placeholder script yüklendiğinde göreceksiniz:
- 🔧 Mavi bir bilgi kutusu
- ✅ "Entegrasyon başarılı!" mesajı
- 📊 Yüklenen veri özeti (Product ID, Groups, Options, Variants)

Console'da şunları kontrol edin:
```javascript
console.log(window.metafieldDataV3);  // Product group verisi
console.log(window.productId);         // Ürün ID'si
console.log(window.metacss);           // Custom CSS
console.log(window.metastyles);        // Style ayarları
```

**Olası Durumlar:**

1. **✅ Başarılı:** Mavi kutu görünüyor, veriler yükleniyor
   - Entegrasyon doğru çalışıyor
   - Gerçek JavaScript dosyasını alıp değiştirmeye hazırsınız

2. **⚠️ No Data:** Sarı kutu görünüyor
   - `metafieldDataV3` boş array `[]` dönüyor
   - Metafield erişimi henüz açılmamış veya ürün group'a eklenmemiş

3. **⚠️ Product Not in Group:** Sarı kutu görünüyor
   - Veriler var ama bu ürün group'ta değil
   - SEO Variants admin panelinde ürünü bir group'a ekleyin

#### Gerçek Script ile Test (Dosyayı Aldıktan Sonra)

Gerçek `seo-variants-unified.js` dosyasını yerleştirdikten sonra:
- Variant picker render olmalı (button, color swatch, image, dropdown)
- Seçeneklere tıklayınca ürünler arası geçiş yapmalı
- Disabled state'ler doğru çalışmalı
- Custom CSS uygulanmalı

## 🧹 Temizlik (Opsiyonel)

Eski React implementasyonunu kaldırabilirsiniz:

```bash
# Eski dosyaları sil
rm app/utils/seo-variants.ts
rm app/routes/api.seo-variants.$productId.ts

# Variant selector bileşenini kontrol et
# Eğer sadece SEO Variants için kullanılıyorsa silebilirsiniz
```

## 🔧 Sorun Giderme

### Picker görünmüyor
- `window.metafieldDataV3` dolu mu kontrol edin
- Ürün bir product group'a ait mi kontrol edin
- Console'da JavaScript hatası var mı bakın

### Metafield'lar boş
- SEO Variants desteğinden metafield erişimi istediniz mi?
- Query'de namespace `seo_variants_app` olarak doğru mu?

### JavaScript yüklenmiyor
- `public/seo-variants-unified.js` dosyası var mı?
- Network tab'ında 404 hatası var mı?

### Stil bozuk görünüyor
- `public/seo-variants.css` dosyası yükleniyor mu?
- Merchant'ın custom CSS'i `window.metacss` ile yükleniyor mu?

## 📞 Destek

Sorun yaşarsanız SEO Variants destek ekibine şunları gönderin:
- Tarayıcı console log'ları
- Network tab screenshot'ı
- `window.metafieldDataV3` içeriği

## 🎯 Avantajlar

Bu basit entegrasyon yöntemi:
- ✅ 15 dakikada kurulur
- ✅ Otomatik güncellemeler alır
- ✅ Tüm özellikler çalışır (carousel, dropdown, vb.)
- ✅ Bakım gerektirmez
- ✅ SEO Variants'ın test ettiği kod kullanılır

## 📚 Ek Bilgi

Daha fazla bilgi için SEO Variants dökümanına bakın veya destek ekibiyle iletişime geçin.
