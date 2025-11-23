import { getProductOptions } from "@shopify/hydrogen";
import { useMemo, useState } from "react";
import type {
  ProductQuery,
  ProductVariantFragment,
} from "storefront-api.generated";
import { ProductOptionValues } from "~/components/product/product-option-values";
import type { SizeData } from "~/sections/main-product/shoe-size-grid";
import { ShoeSizeGrid } from "~/sections/main-product/shoe-size-grid";
import type { Region } from "~/sections/main-product/shoe-size-tabs";
import { ShoeSizeTabs } from "~/sections/main-product/shoe-size-tabs";
import {
  convertUStoEU,
  convertUStoUK,
  formatSize,
  isValidShoeSize,
  parseShoeSize,
} from "~/utils/shoe-size-converter";
import { hasOnlyDefaultVariant } from "~/utils/product";

export function VariantSelectorWithShoeSize({
  product,
  selectedVariant,
  setSelectedVariant,
  sizeOptionName = "Size",
  defaultRegion = "US",
}: {
  product: NonNullable<ProductQuery["product"]>;
  selectedVariant: ProductVariantFragment;
  setSelectedVariant: (variant: ProductVariantFragment) => void;
  sizeOptionName?: string;
  defaultRegion?: Region;
}) {
  const [activeRegion, setActiveRegion] = useState<Region>(defaultRegion);

  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  if (productOptions.length === 0 || hasOnlyDefaultVariant(productOptions)) {
    return null;
  }

  const selectedOptions = selectedVariant?.selectedOptions || [];

  // Find size option and check if it's a shoe product
  const sizeOption = productOptions.find((opt) => opt.name === sizeOptionName);
  const isShoeProduct = useMemo(() => {
    if (!sizeOption) return false;
    return sizeOption.optionValues.every((optionValue) =>
      isValidShoeSize(optionValue.name),
    );
  }, [sizeOption]);

  // Generate size data for shoe sizes
  const sizesByRegion = useMemo(() => {
    if (!sizeOption || !isShoeProduct) return null;

    const usSizes = sizeOption.optionValues
      .map((optionValue) => {
        const usSize = parseShoeSize(optionValue.name);
        if (usSize === null) return null;

        return {
          us: usSize,
          uk: convertUStoUK(usSize),
          eu: convertUStoEU(usSize),
          optionValue,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    return {
      US: usSizes.map((item) => ({
        displayValue: formatSize(item.us),
        originalValue: item.optionValue.name,
        available: item.optionValue.available,
        variantUriQuery: item.optionValue.variantUriQuery,
        selected: item.optionValue.selected,
        exists: item.optionValue.exists,
        firstSelectableVariant: item.optionValue.firstSelectableVariant,
      })),
      UK: usSizes.map((item) => ({
        displayValue: formatSize(item.uk),
        originalValue: item.optionValue.name,
        available: item.optionValue.available,
        variantUriQuery: item.optionValue.variantUriQuery,
        selected: item.optionValue.selected,
        exists: item.optionValue.exists,
        firstSelectableVariant: item.optionValue.firstSelectableVariant,
      })),
      EU: usSizes.map((item) => ({
        displayValue: formatSize(item.eu),
        originalValue: item.optionValue.name,
        available: item.optionValue.available,
        variantUriQuery: item.optionValue.variantUriQuery,
        selected: item.optionValue.selected,
        exists: item.optionValue.exists,
        firstSelectableVariant: item.optionValue.firstSelectableVariant,
      })),
    };
  }, [sizeOption, isShoeProduct]);

  const handleSizeSelect = (
    originalValue: string,
    variantUriQuery: string,
  ) => {
    // Find the size in the current region
    const currentSizes = sizesByRegion?.[activeRegion];
    const sizeData = currentSizes?.find(
      (s) => s.originalValue === originalValue,
    );

    if (sizeData?.firstSelectableVariant) {
      setSelectedVariant(sizeData.firstSelectableVariant);
    }
  };

  return (
    <div className="space-y-4">
      {productOptions.map((option) => {
        const { name } = option;
        const selected = selectedOptions.find((opt) => opt.name === name);

        // Use shoe size converter for size option if it's a shoe product
        if (name === sizeOptionName && isShoeProduct && sizesByRegion) {
          const currentSizes = sizesByRegion[activeRegion];
          return (
            <div className="space-y-3" key={name}>
              <div className="flex items-center justify-between">
                <legend className="leading-tight">
                  <span className="font-bold">{name}</span>
                  {selected?.value && <span>: {selected.value}</span>}
                </legend>
                <ShoeSizeTabs
                  activeRegion={activeRegion}
                  onRegionChange={setActiveRegion}
                />
              </div>
              <ShoeSizeGrid
                sizes={currentSizes}
                onSizeSelect={handleSizeSelect}
              />
            </div>
          );
        }

        // Use normal selector for other options
        return (
          <div className="space-y-2" key={name}>
            <legend className="leading-tight">
              <span className="font-bold">{name}</span>
              {selected?.value && <span>: {selected.value}</span>}
            </legend>
            <ProductOptionValues
              option={option}
              onVariantChange={(newVariant: ProductVariantFragment) => {
                setSelectedVariant(newVariant);
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
