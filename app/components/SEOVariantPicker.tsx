import { useSEOVariants } from '~/hooks/useSEOVariants';
import type { ProductGroup, StyleSettings } from '~/utils/seo-variants';

interface SEOVariantPickerProps {
  productId: string;
  productGroup: ProductGroup;
  styleSettings?: StyleSettings;
  customCSS?: string;
  debug?: boolean;
}

export function SEOVariantPicker({
  productId,
  productGroup,
  styleSettings,
  customCSS,
  debug = false,
}: SEOVariantPickerProps) {
  const containerRef = useSEOVariants({
    productId,
    productGroup,
    styleSettings,
    customCSS,
    debug,
  });

  return (
    <div id="seo-variants" data-variant-picker="seo-variants">
      <div
        id="variant-picker-content"
        ref={containerRef}
        data-seo-variants-active="true"
      />
    </div>
  );
}
