import { IMAGES_PLACEHOLDERS } from "@weaverse/hydrogen";
import clsx from "clsx";
import type { CSSProperties } from "react";
import { Image } from "~/components/image";

interface CustomPopupProps {
  image: string;
  title: string;
  description: string;
  popupWidth: number;
  offsetX: number;
  offsetY: number;
}

export function CustomPopup({
  image = IMAGES_PLACEHOLDERS.product_1,
  title = "Custom Hotspot",
  description = "Add your custom description here",
  popupWidth,
  offsetX,
  offsetY,
}: CustomPopupProps) {
  return (
    <div
      className={clsx(
        "absolute z-10 py-1.5 text-sm transition-all sm:text-base",
        "invisible opacity-0",
        "w-40 sm:w-(--popup-width)",
        "translate-x-[calc(var(--translate-x-ratio)*var(--spot-size))]",
        "translate-y-[calc(var(--translate-y-ratio)*-16px)]",
        "group-hover:visible group-hover:opacity-100",
        "group-hover:translate-x-[calc(var(--translate-x-ratio)*var(--spot-size))]",
        "group-hover:translate-y-0",
      )}
      style={
        {
          "--translate-x-ratio": offsetX > 50 ? 1 : -1,
          "--translate-y-ratio": offsetY > 50 ? 1 : -1,
          "--popup-width": `${popupWidth}px`,
          top: offsetY > 50 ? "auto" : "100%",
          bottom: offsetY > 50 ? "100%" : "auto",
          left: offsetX > 50 ? "auto" : "100%",
          right: offsetX > 50 ? "100%" : "auto",
        } as CSSProperties
      }
    >
      <div className="flex flex-col gap-3 bg-white p-2.5 shadow-lg sm:flex-row">
        {image && (
          <div className="h-auto w-full sm:w-28">
            <img
              src={image}
              alt={title}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="flex flex-col gap-2 py-2">
          <div className="space-y-1">
            {title && <div className="font-semibold">{title}</div>}
            {description && (
              <div className="text-sm text-gray-600">{description}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
