import {
  getAdjacentAndFirstAvailableVariants,
  getProductOptions,
  useOptimisticVariant,
} from "@shopify/hydrogen";
import { createSchema, type HydrogenComponentProps } from "@weaverse/hydrogen";
import { useMemo, useState } from "react";
import { useLoaderData, useNavigate } from "react-router";
import type { loader as productRouteLoader } from "~/routes/products/product";
import { isCombinedListing } from "~/utils/combined-listings";
import {
  convertUStoEU,
  convertUStoUK,
  formatSize,
  isValidShoeSize,
  parseShoeSize,
} from "~/utils/shoe-size-converter";
import type { SizeData } from "./shoe-size-grid";
import { ShoeSizeGrid } from "./shoe-size-grid";
import type { Region } from "./shoe-size-tabs";
import { ShoeSizeTabs } from "./shoe-size-tabs";

interface ShoeSizeConverterProps extends HydrogenComponentProps {
  ref: React.Ref<HTMLDivElement>;
  sizeOptionName: string;
  sizeGuideUrl?: string;
  sizeGuideText: string;
  showSizeGuide: boolean;
  defaultRegion: Region;
}

export default function ShoeSizeConverter(props: ShoeSizeConverterProps) {
  const {
    ref,
    sizeOptionName,
    sizeGuideUrl,
    sizeGuideText,
    showSizeGuide,
    defaultRegion,
    ...rest
  } = props;

  const { product } = useLoaderData<typeof productRouteLoader>();
  const navigate = useNavigate();
  const [activeRegion, setActiveRegion] = useState<Region>(defaultRegion);

  const selectedVariant = useOptimisticVariant(
    product?.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );

  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const combinedListing = isCombinedListing(product);

  // Find the size option
  const sizeOption = useMemo(() => {
    return productOptions.find((opt) => opt.name === sizeOptionName);
  }, [productOptions, sizeOptionName]);

  // Check if this is a shoe product with valid numeric sizes
  const isShoeProduct = useMemo(() => {
    if (!sizeOption) {
      console.log("Shoe Size Converter: No size option found");
      return false;
    }

    console.log("Shoe Size Converter: Size option found:", sizeOption.name);
    console.log("Shoe Size Converter: Size values:", sizeOption.optionValues.map(v => v.name));

    const allSizesValid = sizeOption.optionValues.every((optionValue) => {
      const isValid = isValidShoeSize(optionValue.name);
      console.log(`Shoe Size Converter: Size "${optionValue.name}" is valid:`, isValid);
      return isValid;
    });

    console.log("Shoe Size Converter: All sizes valid:", allSizesValid);
    return allSizesValid && sizeOption.optionValues.length > 0;
  }, [sizeOption]);

  // Generate size data for all regions
  const sizesByRegion = useMemo(() => {
    if (!sizeOption || !isShoeProduct) return null;

    const usSizes = sizeOption.optionValues.map((optionValue) => {
      const usSize = parseShoeSize(optionValue.name);
      if (usSize === null) return null;

      return {
        us: usSize,
        uk: convertUStoUK(usSize),
        eu: convertUStoEU(usSize),
        optionValue,
      };
    }).filter((item): item is NonNullable<typeof item> => item !== null);

    return {
      US: usSizes.map((item) => ({
        displayValue: formatSize(item.us),
        originalValue: item.optionValue.name,
        available: item.optionValue.available,
        variantUriQuery: item.optionValue.variantUriQuery,
        selected: item.optionValue.selected,
        exists: item.optionValue.exists,
      })),
      UK: usSizes.map((item) => ({
        displayValue: formatSize(item.uk),
        originalValue: item.optionValue.name,
        available: item.optionValue.available,
        variantUriQuery: item.optionValue.variantUriQuery,
        selected: item.optionValue.selected,
        exists: item.optionValue.exists,
      })),
      EU: usSizes.map((item) => ({
        displayValue: formatSize(item.eu),
        originalValue: item.optionValue.name,
        available: item.optionValue.available,
        variantUriQuery: item.optionValue.variantUriQuery,
        selected: item.optionValue.selected,
        exists: item.optionValue.exists,
      })),
    };
  }, [sizeOption, isShoeProduct]);

  // If not a shoe product, render nothing
  if (!product || !isShoeProduct || !sizesByRegion) {
    return null;
  }

  const currentSizes = sizesByRegion[activeRegion];

  const handleSizeSelect = (originalValue: string, variantUriQuery: string) => {
    const to = `?${variantUriQuery}`;
    navigate(to, { replace: !combinedListing });
  };

  return (
    <div ref={ref} {...rest} className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold">Choose your size</h3>
        <ShoeSizeTabs
          activeRegion={activeRegion}
          onRegionChange={setActiveRegion}
        />
      </div>

      {showSizeGuide && sizeGuideUrl && (
        <a
          href={sizeGuideUrl}
          className="inline-flex items-center gap-2 text-sm text-body-subtle hover:text-body"
        >
          {sizeGuideText}
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="rotate-[-45deg]"
          >
            <path
              d="M8 3L8 13M8 13L13 8M8 13L3 8"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      )}

      <ShoeSizeGrid sizes={currentSizes} onSizeSelect={handleSizeSelect} />
    </div>
  );
}

export const schema = createSchema({
  type: "mp--shoe-size-converter",
  title: "Shoe Size Converter",
  limit: 1,
  enabledOn: {
    pages: ["PRODUCT"],
  },
  settings: [
    {
      group: "General",
      inputs: [
        {
          type: "heading",
          label: "Shoe Size Converter",
          helpText:
            "Displays shoe sizes with UK/US/EU tabs. Only works for products with numeric size options (3-18 range, including half sizes like 7.5).",
        },
        {
          type: "text",
          label: "Size option name",
          name: "sizeOptionName",
          defaultValue: "Size",
          placeholder: "Size",
        },
        {
          type: "select",
          label: "Default region",
          name: "defaultRegion",
          defaultValue: "US",
          configs: {
            options: [
              { value: "US", label: "US" },
              { value: "UK", label: "UK" },
              { value: "EU", label: "EU" },
            ],
          },
        },
      ],
    },
    {
      group: "Size Guide",
      inputs: [
        {
          type: "switch",
          label: "Show size guide link",
          name: "showSizeGuide",
          defaultValue: true,
        },
        {
          type: "text",
          label: "Size guide text",
          name: "sizeGuideText",
          defaultValue: "Need help? Visit our size guide",
          condition: (data: ShoeSizeConverterProps) => data.showSizeGuide,
        },
        {
          type: "text",
          label: "Size guide URL",
          name: "sizeGuideUrl",
          placeholder: "/pages/size-guide",
          condition: (data: ShoeSizeConverterProps) => data.showSizeGuide,
        },
      ],
    },
  ],
});
