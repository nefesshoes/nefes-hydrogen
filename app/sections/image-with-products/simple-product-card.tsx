import { Money } from "@shopify/hydrogen";
import type { ProductCardFragment } from "storefront-api.generated";
import { Image } from "~/components/image";
import { Link } from "~/components/link";
import { StarRating } from "~/components/star-rating";
import { usePrefixPathWithLocale } from "~/hooks/use-prefix-path-with-locale";
import { cn } from "~/utils/cn";

export function SimpleProductCard({
  product,
  className,
}: {
  product: ProductCardFragment;
  className?: string;
}) {
  const productPageHref = usePrefixPathWithLocale(
    `/products/${product.handle}`,
  );

  const { images, priceRange, vendor, title } = product;
  const { minVariantPrice } = priceRange;
  const firstVariant = product.selectedOrFirstAvailableVariant;
  const image = images.nodes[0];

  // Check if product is on sale
  const compareAtPrice = firstVariant?.compareAtPrice;
  const hasDiscount =
    compareAtPrice &&
    Number.parseFloat(compareAtPrice.amount) >
      Number.parseFloat(minVariantPrice.amount);

  // Mock rating - in real scenario, this would come from reviews
  const mockRating = 4.5;
  const mockReviewCount = 9;

  return (
    <div className={cn("group flex flex-col", className)}>
      {/* Product Image */}
      {image && (
        <Link
          to={productPageHref}
          prefetch="intent"
          className="relative block aspect-square overflow-hidden rounded-lg bg-gray-100"
        >
          <Image
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="300px"
            data={image}
            width={300}
            alt={image.altText || `Picture of ${title}`}
            loading="lazy"
          />
        </Link>
      )}

      {/* Product Info */}
      <div className="mt-4 flex flex-1 flex-col space-y-2">
        {/* Vendor */}
        {vendor && (
          <div className="text-xs uppercase tracking-wider text-gray-400">
            {vendor}
          </div>
        )}

        {/* Product Title */}
        <Link
          to={productPageHref}
          prefetch="intent"
          className="block text-base font-semibold leading-tight text-gray-900 hover:text-gray-700"
        >
          {title}
        </Link>

        {/* Star Rating */}
        <div className="flex items-center gap-2">
          <StarRating rating={mockRating} className="text-(--color-product-reviews)" />
          <span className="text-sm text-gray-500">({mockReviewCount})</span>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200" />

        {/* Price */}
        <div className="flex items-baseline gap-2">
          <div className="text-xl font-bold text-gray-900">
            <Money withoutTrailingZeros data={minVariantPrice} />
          </div>
          {hasDiscount && compareAtPrice && (
            <div className="text-sm text-gray-400 line-through">
              <Money withoutTrailingZeros data={compareAtPrice} />
            </div>
          )}
        </div>

        {/* Choose options button */}
        <Link
          to={productPageHref}
          prefetch="intent"
          className="mt-auto block w-full rounded-lg bg-gray-800 px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-gray-900"
        >
          Ürün Seçenekleri
        </Link>
      </div>
    </div>
  );
}
