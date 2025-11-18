import { cn } from "~/utils/cn";

export interface SizeData {
  displayValue: string;      // e.g., "EU 42", "US 9", "UK 8.5"
  originalValue: string;     // Original US size for variant lookup
  available: boolean;        // Stock availability
  variantUriQuery: string;   // Query string for navigation
  selected: boolean;
  exists: boolean;           // Whether variant exists
}

export interface ShoeSizeGridProps {
  sizes: SizeData[];
  onSizeSelect: (originalValue: string, variantUriQuery: string) => void;
}

export function ShoeSizeGrid({ sizes, onSizeSelect }: ShoeSizeGridProps) {
  return (
    <div className="grid grid-cols-4 gap-3">
      {sizes.map((size) => (
        <button
          key={size.displayValue}
          type="button"
          disabled={!size.exists}
          onClick={() => {
            if (size.exists && !size.selected) {
              onSizeSelect(size.originalValue, size.variantUriQuery);
            }
          }}
          className={cn(
            "border px-4 py-3 text-center transition-colors",
            !size.exists && "cursor-not-allowed",
            size.selected
              ? "border-body bg-body text-body-inverse"
              : "border-line-subtle hover:border-line",
            !size.available && size.exists && "bg-gray-100",
          )}
        >
          {size.available ? (
            <span className="font-medium">{size.displayValue}</span>
          ) : (
            <div className="flex flex-col">
              <span className="font-medium text-body-subtle line-through">
                {size.displayValue}
              </span>
              <span className="text-xs text-body-subtle">Get notified</span>
            </div>
          )}
        </button>
      ))}
    </div>
  );
}
