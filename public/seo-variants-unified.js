/**
 * SEO Variants - Placeholder JavaScript
 * 
 * Bu dosya geçici bir placeholder'dır.
 * SEO Variants destek ekibinden gerçek seo-variants-unified.js dosyasını
 * alıp bu dosyanın üzerine yazmanız gerekiyor.
 * 
 * Test için basit bir mesaj gösterir.
 */

(function() {
  'use strict';
  
  console.log('🔧 SEO Variants Placeholder Script Loaded');
  console.log('📦 Product ID:', window.productId);
  console.log('📊 Metafield Data:', window.metafieldDataV3);
  console.log('🎨 Custom CSS:', window.metacss ? 'Loaded' : 'Not found');
  console.log('⚙️ Styles:', window.metastyles);
  
  // Container'ı bul
  const container = document.getElementById('variant-picker-content');
  
  if (!container) {
    console.error('❌ SEO Variants container not found!');
    return;
  }
  
  // Metafield verisi var mı kontrol et
  let productGroups;
  try {
    productGroups = typeof window.metafieldDataV3 === 'string' 
      ? JSON.parse(window.metafieldDataV3) 
      : window.metafieldDataV3;
  } catch (e) {
    console.error('❌ Failed to parse metafieldDataV3:', e);
    productGroups = [];
  }
  
  if (!productGroups || productGroups.length === 0) {
    console.warn('⚠️ No product groups found. This product may not be in a SEO Variants group.');
    container.innerHTML = `
      <div style="padding: 1rem; background: #fff3cd; border: 1px solid #ffc107; border-radius: 4px; margin: 1rem 0;">
        <strong>⚠️ SEO Variants - No Data</strong>
        <p style="margin: 0.5rem 0 0 0; font-size: 14px;">
          Bu ürün için SEO Variants verisi bulunamadı. Olası nedenler:
        </p>
        <ul style="margin: 0.5rem 0 0 1.5rem; font-size: 14px;">
          <li>Ürün bir product group'a eklenmemiş</li>
          <li>Metafield API erişimi henüz açılmamış</li>
          <li>Namespace yanlış (<code>seo_variants_app</code> olmalı)</li>
        </ul>
      </div>
    `;
    return;
  }
  
  // Aktif product group'u bul
  const currentProductId = `gid://shopify/Product/${window.productId}`;
  let activeGroup = null;
  
  for (const group of productGroups) {
    if (group.variants && group.variants.some(v => v.shopify_id === currentProductId)) {
      activeGroup = group;
      break;
    }
  }
  
  if (!activeGroup) {
    console.warn('⚠️ Current product not found in any product group');
    container.innerHTML = `
      <div style="padding: 1rem; background: #fff3cd; border: 1px solid #ffc107; border-radius: 4px; margin: 1rem 0;">
        <strong>⚠️ SEO Variants - Product Not in Group</strong>
        <p style="margin: 0.5rem 0 0 0; font-size: 14px;">
          Bu ürün SEO Variants product group'larında bulunamadı.
        </p>
      </div>
    `;
    return;
  }
  
  console.log('✅ Active product group found:', activeGroup);
  
  // Placeholder UI göster
  container.style.display = 'block';
  container.innerHTML = `
    <div style="padding: 1.5rem; background: #d1ecf1; border: 2px solid #0c5460; border-radius: 8px; margin: 1rem 0;">
      <h3 style="margin: 0 0 1rem 0; color: #0c5460;">
        🔧 SEO Variants - Placeholder Script
      </h3>
      <p style="margin: 0 0 0.5rem 0; font-size: 14px;">
        <strong>✅ Entegrasyon başarılı!</strong> Veriler doğru şekilde yükleniyor.
      </p>
      <p style="margin: 0 0 1rem 0; font-size: 14px;">
        Gerçek variant picker'ı görmek için:
      </p>
      <ol style="margin: 0 0 1rem 1.5rem; font-size: 14px;">
        <li>SEO Variants destek ekibinden <code>seo-variants-unified.js</code> dosyasını isteyin</li>
        <li>Dosyayı <code>public/seo-variants-unified.js</code> olarak kaydedin (bu dosyanın üzerine yazın)</li>
        <li>Sayfayı yenileyin</li>
      </ol>
      <div style="background: white; padding: 1rem; border-radius: 4px; font-family: monospace; font-size: 12px;">
        <strong>📊 Yüklenen Veri:</strong><br>
        Product ID: ${window.productId}<br>
        Product Groups: ${productGroups.length}<br>
        Options: ${activeGroup.options ? activeGroup.options.length : 0}<br>
        Variants: ${activeGroup.variants ? activeGroup.variants.length : 0}
      </div>
    </div>
  `;
  
  // Custom CSS'i uygula
  if (window.metacss) {
    const style = document.createElement('style');
    style.textContent = window.metacss;
    document.head.appendChild(style);
    console.log('✅ Custom CSS applied');
  }
  
})();
