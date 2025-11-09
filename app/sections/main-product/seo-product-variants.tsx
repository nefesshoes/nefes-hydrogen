import { createSchema, type HydrogenComponentProps } from "@weaverse/hydrogen";
import { useLoaderData } from "react-router";
import type { loader as productRouteLoader } from "~/routes/products/product";
import { SEOVariantPicker } from "~/components/SEOVariantPicker";
import type { ProductGroup } from "~/utils/seo-variants";
import { useEffect, useRef } from "react";

interface SeoProductVariantsProps extends HydrogenComponentProps {
  ref?: React.Ref<HTMLDivElement>;
  debug?: boolean;
  useLegacyScript?: boolean;
}

export default function SeoProductVariants(props: SeoProductVariantsProps) {
  const { ref, debug = false, useLegacyScript = false, ...rest } = props;
  const { product } = useLoaderData<typeof productRouteLoader>();
  const scriptLoaded = useRef(false);
  
  // Extract numeric ID early
  const numericId = product?.id?.split("/").pop();

  // Legacy script loader (fallback)
  useEffect(() => {
    if (!useLegacyScript || typeof window === "undefined" || !product?.id || !numericId) return;
    
    // Set window variables that the script expects
    (window as any).seoVariantsBlockPresent = true;
    (window as any).productId = Number(numericId);
    (window as any).isProductPage = true;

    console.log("SEO Variants: Legacy mode - Set window.productId to", numericId);
    console.log("SEO Variants: Checking window.metafieldDataV3:", !!(window as any).metafieldDataV3);

    if (!scriptLoaded.current) {
      const script = document.createElement("script");
      script.src = "https://cdn.shopify.com/extensions/019a5eaa-a425-7412-87ba-c64ea79bc228/seov-3-258/assets/seo-variants-unified.js";
      script.defer = true;
      script.onload = () => {
        console.log("SEO Variants: Legacy script loaded");
        console.log("SEO Variants: window.metafieldDataV3 available:", !!(window as any).metafieldDataV3);
        console.log("SEO Variants: window.metastyles available:", !!(window as any).metastyles);
        
        // Dispatch container ready event
        document.dispatchEvent(new CustomEvent('seoVariantsContainerReady'));
      };
      script.onerror = () => console.error("SEO Variants: Failed to load legacy script");
      document.body.appendChild(script);
      scriptLoaded.current = true;

      const style = document.createElement("style");
      style.id = "seo-variants-style";
      style.textContent = `
        #seo-variants { display: block; visibility: visible; }
        #variant-picker-content { display: block; visibility: visible; opacity: 1; }
      `;
      document.head.appendChild(style);
    }
  }, [useLegacyScript, product?.id]);

  if (!product?.id) {
    return null;
  }

  // If using legacy script, render container and load data from API
  if (useLegacyScript) {
    // Also try to load data from our API endpoint
    useEffect(() => {
      if (typeof window === "undefined" || !numericId) return;

      // Check if window.metafieldDataV3 is already set by App Embed
      if ((window as any).metafieldDataV3) {
        console.log("SEO Variants: Data already available from App Embed");
        return;
      }

      // If not, fetch from our API
      console.log("SEO Variants: Fetching data from API...");
      fetch(`/api/seo-variants/${numericId}`)
        .then(res => res.json())
        .then((data: any) => {
          if (data.error) {
            console.error("SEO Variants API error:", data.error);
            return;
          }

          // Set window variables
          (window as any).metafieldDataV3 = data.metafieldDataV3;
          (window as any).metastyles = data.metastyles;
          (window as any).metacss = data.metacss;

          console.log("SEO Variants: Data loaded from API");
          console.log("SEO Variants: metafieldDataV3:", data.metafieldDataV3);

          // Trigger script initialization
          document.dispatchEvent(new CustomEvent('seoVariantsContainerReady'));
        })
        .catch(error => {
          console.error("SEO Variants: Failed to fetch data from API", error);
        });
    }, [numericId]);

    return (
      <div {...rest} ref={ref}>
        <div
          id="seo-variants"
          data-block-loaded="true"
          data-seo-variants-protected="true"
          data-variant-picker="seo-variants"
        >
          <div id="variant-picker-content" />
        </div>
      </div>
    );
  }

  // Get SEO Variants metafield data
  const productAny = product as any;
  
  // Debug: Log all metafields
  console.log("=== SEO VARIANTS DEBUG START ===");
  console.log("Product ID (full):", product.id);
  console.log("Product ID (numeric):", numericId);
  console.log("Product handle:", product.handle);
  console.log("Product object keys:", Object.keys(product));
  console.log("Metafields type:", typeof productAny.metafields);
  console.log("Metafields is array:", Array.isArray(productAny.metafields));
  console.log("Metafields length:", productAny.metafields?.length);
  console.log("All metafields:", JSON.stringify(productAny.metafields, null, 2));
  
  // Check if badges metafield exists (to verify GraphQL is working)
  console.log("Badges metafield:", productAny.badges);
  console.log("=== SEO VARIANTS DEBUG END ===");
  
  // Try to find metafield in different possible locations
  let seoVariantsMetafield = null;
  
  // Method 1: Check the aliased seoVariantsMetafields field
  if (productAny.seoVariantsMetafields && Array.isArray(productAny.seoVariantsMetafields)) {
    console.log("SEO Variants: Found seoVariantsMetafields array:", productAny.seoVariantsMetafields);
    seoVariantsMetafield = productAny.seoVariantsMetafields.find(
      (mf: any) => mf?.key === "product_group_data"
    );
  }
  
  // Method 2: Fallback to direct metafields array (if query structure changes)
  if (!seoVariantsMetafield && productAny.metafields && Array.isArray(productAny.metafields)) {
    console.log("SEO Variants: Checking metafields array:", productAny.metafields);
    seoVariantsMetafield = productAny.metafields.find(
      (mf: any) => mf?.namespace === "seo_variants" && mf?.key === "product_group_data"
    );
  }
  
  // Method 3: Check if metafields is an object with direct access
  if (!seoVariantsMetafield && productAny.seoVariants) {
    seoVariantsMetafield = productAny.seoVariants.productGroupData;
  }
  
  // Method 3: Check window object (for backward compatibility with old script)
  if (!seoVariantsMetafield && typeof window !== 'undefined') {
    const windowAny = window as any;
    if (windowAny.metafieldDataV3) {
      console.log("SEO Variants: Found data in window.metafieldDataV3");
      const productGroupData = windowAny.metafieldDataV3;
      if (Array.isArray(productGroupData)) {
        const productGroup = productGroupData.find((pg: any) => 
          pg.variants?.some((v: any) => v.shopify_id === product.id)
        );
        if (productGroup) {
          seoVariantsMetafield = { value: JSON.stringify(productGroup) };
        }
      }
    }
  }

  console.log("SEO Variants: Found metafield:", seoVariantsMetafield);

  if (!seoVariantsMetafield?.value) {
    console.warn("SEO Variants: No metafield data found");
    console.warn("SEO Variants: seoVariantsMetafields:", productAny.seoVariantsMetafields?.map((mf: any) => ({
      key: mf?.key,
      hasValue: !!mf?.value,
      valueLength: mf?.value?.length
    })));
    console.warn("SEO Variants: Available metafields:", productAny.metafields?.map((mf: any) => ({
      namespace: mf?.namespace,
      key: mf?.key,
      hasValue: !!mf?.value
    })));
    
    // Show a helpful message in development
    if (debug) {
      return (
        <div {...rest} ref={ref} style={{ padding: '20px', border: '2px dashed #ccc', margin: '20px 0' }}>
          <p style={{ color: '#666', fontSize: '14px' }}>
            <strong>SEO Variants:</strong> No metafield data found for this product.
            <br />
            Please ensure the product has the following metafield:
            <br />
            <code>namespace: "seo_variants", key: "product_group_data"</code>
          </p>
        </div>
      );
    }
    
    return null;
  }

  let productGroup: ProductGroup | null = null;
  
  try {
    const parsed = JSON.parse(seoVariantsMetafield.value) as any;
    
    // Check if parsed data is an array (multiple product groups) or single object
    if (Array.isArray(parsed)) {
      // Find the product group that contains this product
      productGroup = parsed.find((pg: any) => 
        pg.variants?.some((v: any) => v.shopify_id === product.id)
      ) as ProductGroup;
      
      if (!productGroup) {
        console.warn("SEO Variants: Product group not found in array for product:", product.id);
        if (debug) {
          return (
            <div {...rest} ref={ref} style={{ padding: '20px', border: '2px dashed orange', margin: '20px 0' }}>
              <p style={{ color: '#666', fontSize: '14px' }}>
                <strong>SEO Variants:</strong> Product group not found.
                <br />
                This product (ID: {product.id}) is not in any of the {parsed.length} product groups.
              </p>
            </div>
          );
        }
        return null;
      }
    } else if (parsed && parsed.options && parsed.variants) {
      // Single product group object
      productGroup = parsed as ProductGroup;
      
      // Verify this product is in the group
      const isInGroup = productGroup.variants.some((v: any) => v.shopify_id === product.id);
      if (!isInGroup) {
        console.warn("SEO Variants: Product not found in product group:", product.id);
        if (debug) {
          return (
            <div {...rest} ref={ref} style={{ padding: '20px', border: '2px dashed orange', margin: '20px 0' }}>
              <p style={{ color: '#666', fontSize: '14px' }}>
                <strong>SEO Variants:</strong> Product not in group.
                <br />
                This product (ID: {product.id}) is not in the product group.
              </p>
            </div>
          );
        }
        return null;
      }
    }
  } catch (error) {
    console.error("SEO Variants: Failed to parse metafield data", error);
    return null;
  }

  if (!productGroup) {
    console.warn("SEO Variants: Invalid product group data structure");
    return null;
  }
  
  console.log("SEO Variants: Found product group with", productGroup.variants.length, "variants");

  // Get style settings metafield
  const styleSettingsMetafield = productAny.seoVariantsMetafields?.find(
    (mf: any) => mf?.key === "style_settings"
  ) || productAny.metafields?.find(
    (mf: any) => mf?.namespace === "seo_variants" && mf?.key === "style_settings"
  );

  let styleSettings: any = {};
  if (styleSettingsMetafield?.value) {
    try {
      styleSettings = JSON.parse(styleSettingsMetafield.value);
    } catch (error) {
      if (debug) {
        console.warn("SEO Variants: Failed to parse style settings", error);
      }
    }
  }

  // Get custom CSS metafield
  const customCSSMetafield = productAny.seoVariantsMetafields?.find(
    (mf: any) => mf?.key === "custom_css"
  ) || productAny.metafields?.find(
    (mf: any) => mf?.namespace === "seo_variants" && mf?.key === "custom_css"
  );

  const customCSS = customCSSMetafield?.value || undefined;

  return (
    <div {...rest} ref={ref}>
      <SEOVariantPicker
        productId={numericId || ""}
        productGroup={productGroup}
        styleSettings={styleSettings}
        customCSS={customCSS}
        debug={debug}
      />
    </div>
  );
}

export const schema = createSchema({
  type: "seo-product-variants",
  title: "SEO Product Variants",
  settings: [
    {
      group: "General",
      inputs: [
        {
          type: "heading",
          label: "SEO Product Variants",
          helpText: "This component renders SEO-friendly variant picker for product pages.",
        },
        {
          type: "switch",
          name: "debug",
          label: "Debug Mode",
          defaultValue: false,
          helpText: "Enable console logging for debugging",
        },
        {
          type: "switch",
          name: "useLegacyScript",
          label: "Use Legacy Script",
          defaultValue: false,
          helpText: "Use the original CDN script instead of the new Hydrogen implementation (temporary fallback)",
        },
      ],
    },
  ],
});
