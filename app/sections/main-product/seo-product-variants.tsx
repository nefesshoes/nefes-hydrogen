import { createSchema, type HydrogenComponentProps } from "@weaverse/hydrogen";
import { useLoaderData } from "react-router";
import type { loader as productRouteLoader } from "~/routes/products/product";
import { useEffect, useRef } from "react";

interface SeoProductVariantsProps extends HydrogenComponentProps {
  ref?: React.Ref<HTMLDivElement>;
}

export default function SeoProductVariants(props: SeoProductVariantsProps) {
  const { ref, ...rest } = props;
  const { product } = useLoaderData<typeof productRouteLoader>();
  const scriptLoaded = useRef(false);

  useEffect(() => {
    if (!product?.id || typeof window === "undefined") return;

    // Extract numeric ID from Shopify GID
    const numericId = product.id.split("/").pop();

    // Set required window variables for SEO Variants app
    (window as any).seoVariantsBlockPresent = true;
    (window as any).productId = Number(numericId);
    (window as any).isProductPage = true;

    console.log("SEO Variants: App Block Initialized");
    console.log("SEO Variants: Set productId to", numericId);

    // Load the script dynamically
    if (!scriptLoaded.current) {
      const script = document.createElement("script");
      script.src =
        "https://cdn.shopify.com/extensions/019a5eaa-a425-7412-87ba-c64ea79bc228/seov-3-258/assets/seo-variants-unified.js";
      script.defer = true;
      script.onload = () => {
        console.log("SEO Variants: Script loaded successfully");
      };
      script.onerror = () => {
        console.error("SEO Variants: Failed to load script");
      };
      document.body.appendChild(script);
      scriptLoaded.current = true;

      // Add CSS if not already present
      if (!document.getElementById("seo-variants-style")) {
        const style = document.createElement("style");
        style.id = "seo-variants-style";
        style.textContent = `
          #seo-variants { display: block; visibility: visible; }
          #variant-picker-content { display: block; visibility: visible; opacity: 1; }
        `;
        document.head.appendChild(style);
      }
    }

    return () => {
      // Cleanup if needed
    };
  }, [product?.id]);

  if (!product) {
    return null;
  }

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

export const schema = createSchema({
  type: "seo-product-variants",
  title: "SEO Product Variants",
  inspector: [
    {
      group: "General",
      inputs: [
        {
          type: "heading",
          label: "SEO Product Variants",
          helpText: "This component renders SEO-friendly variant picker for product pages.",
        },
      ],
    },
  ],
});
