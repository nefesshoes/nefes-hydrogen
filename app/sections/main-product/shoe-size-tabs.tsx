import { cn } from "~/utils/cn";

export type Region = "US" | "UK" | "EU";

export interface ShoeSizeTabsProps {
  activeRegion: Region;
  onRegionChange: (region: Region) => void;
}

const REGIONS: Region[] = ["UK", "US", "EU"];

export function ShoeSizeTabs({
  activeRegion,
  onRegionChange,
}: ShoeSizeTabsProps) {
  return (
    <div className="flex justify-end gap-2" role="tablist">
      {REGIONS.map((region) => {
        const isActive = activeRegion === region;
        return (
          <button
            key={region}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={`Show ${region} sizes`}
            onClick={() => onRegionChange(region)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors",
              isActive
                ? "border-2 border-body bg-body text-body-inverse"
                : "border border-line-subtle hover:border-line",
            )}
          >
            {region}
          </button>
        );
      })}
    </div>
  );
}
