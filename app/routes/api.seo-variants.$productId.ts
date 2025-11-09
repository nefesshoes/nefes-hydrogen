import type { LoaderFunction } from "react-router";
import { json } from "react-router";

/**
 * API endpoint to fetch SEO Variants data for a product
 * This mimics what the Shopify App Embed does
 */
export const loader: LoaderFunction = async ({ params, context }) => {
  const { productId } = params;

  if (!productId) {
    return json({ error: "Product ID is required" }, { status: 400 });
  }

  const { storefront } = context;

  try {
    // Query product metafields
    const { product } = await storefront.query(
      `#graphql
        query getProductMetafields($id: ID!) {
          product(id: $id) {
            id
            handle
            seoVariantsMetafields: metafields(identifiers: [
              { namespace: "seo_variants", key: "product_group_data" }
              { namespace: "seo_variants", key: "style_settings" }
              { namespace: "seo_variants", key: "custom_css" }
            ]) {
              key
              namespace
              value
            }
          }
        }
      `,
      {
        variables: {
          id: `gid://shopify/Product/${productId}`,
        },
      }
    );

    if (!product) {
      return json({ error: "Product not found" }, { status: 404 });
    }

    // Parse metafields
    const metafieldDataV3 = product.seoVariantsMetafields?.find(
      (mf: any) => mf.key === "product_group_data"
    )?.value;

    const metastyles = product.seoVariantsMetafields?.find(
      (mf: any) => mf.key === "style_settings"
    )?.value;

    const metacss = product.seoVariantsMetafields?.find(
      (mf: any) => mf.key === "custom_css"
    )?.value;

    // Return data in the format the script expects
    return json({
      productId: Number(productId),
      metafieldDataV3: metafieldDataV3 ? JSON.parse(metafieldDataV3) : null,
      metastyles: metastyles ? JSON.parse(metastyles) : {},
      metacss: metacss || "",
    });
  } catch (error) {
    console.error("SEO Variants API error:", error);
    return json(
      { error: "Failed to fetch SEO Variants data" },
      { status: 500 }
    );
  }
};
