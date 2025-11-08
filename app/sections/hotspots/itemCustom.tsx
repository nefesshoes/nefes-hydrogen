import {
  CircleIcon,
  HandbagIcon,
  PlusIcon,
  TagIcon,
} from "@phosphor-icons/react";
import {
  createSchema,
  type HydrogenComponentProps,
  IMAGES_PLACEHOLDERS,
} from "@weaverse/hydrogen";
import type { CSSProperties } from "react";
import { CustomPopup } from "./custom-popup";

export interface HotspotsItemCustomData {
  icon: "circle" | "plus" | "bag" | "tag";
  iconSize: number;
  offsetX: number;
  offsetY: number;
  image: string;
  title: string;
  description: string;
  popupWidth: number;
}

interface HotspotsItemCustomProps
  extends HydrogenComponentProps,
    HotspotsItemCustomData {
  ref: React.Ref<HTMLDivElement>;
}

const ICONS = {
  circle: CircleIcon,
  plus: PlusIcon,
  bag: HandbagIcon,
  tag: TagIcon,
};

export default function HotspotsItemCustom(props: HotspotsItemCustomProps) {
  const {
    ref,
    icon,
    iconSize,
    offsetX,
    offsetY,
    image,
    title,
    description,
    popupWidth,
    ...rest
  } = props;
  const Icon = ICONS[icon];

  return (
    <div
      ref={ref}
      {...rest}
      className="-translate-x-1/2 -translate-y-1/2 absolute hover:z-1"
      style={
        {
          top: `${offsetY}%`,
          left: `${offsetX}%`,
          "--translate-x-ratio": offsetX > 50 ? 1 : -1,
          "--translate-y-ratio": offsetY > 50 ? 1 : -1,
          "--spot-size": `${iconSize + 16}px`,
        } as CSSProperties
      }
    >
      <div className="relative flex cursor-pointer">
        <span
          className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gray-700 opacity-75"
          style={{ animationDuration: "1500ms" }}
        />
        <span className="group relative inline-flex rounded-full bg-white p-2">
          <Icon style={{ width: iconSize, height: iconSize }} />
          <CustomPopup
            image={image}
            title={title}
            description={description}
            popupWidth={popupWidth}
            offsetX={offsetX}
            offsetY={offsetY}
          />
        </span>
      </div>
    </div>
  );
}

export const schema = createSchema({
  type: "hotspots--item-custom",
  title: "Hotspots custom item",
  settings: [
    {
      group: "Icon",
      inputs: [
        {
          type: "toggle-group",
          name: "icon",
          label: "Icon",
          configs: {
            options: [
              {
                label: "Circle",
                value: "circle",
                icon: "circle",
              },
              {
                label: "Plus",
                value: "plus",
                icon: "plus",
              },
              {
                label: "Bag",
                value: "bag",
                icon: "shopping-bag",
              },
              {
                label: "Tag",
                value: "tag",
                icon: "tag",
              },
            ],
          },
          defaultValue: "plus",
        },
        {
          type: "range",
          name: "iconSize",
          label: "Icon size",
          configs: {
            min: 16,
            max: 32,
            step: 2,
            unit: "px",
          },
          defaultValue: 20,
        },
        {
          type: "range",
          name: "offsetX",
          label: "Offset X",
          configs: {
            min: 0,
            max: 100,
            step: 1,
            unit: "%",
          },
          defaultValue: 50,
        },
        {
          type: "range",
          name: "offsetY",
          label: "Offset Y",
          configs: {
            min: 0,
            max: 100,
            step: 1,
            unit: "%",
          },
          defaultValue: 50,
        },
      ],
    },
    {
      group: "Content",
      inputs: [
        {
          type: "image",
          name: "image",
          label: "Image",
          defaultValue: IMAGES_PLACEHOLDERS.product_1,
        },
        {
          type: "text",
          name: "title",
          label: "Title",
          defaultValue: "Custom Hotspot",
          placeholder: "Enter title",
        },
        {
          type: "textarea",
          name: "description",
          label: "Description",
          defaultValue: "Add your custom description here",
          placeholder: "Enter description",
        },
        {
          type: "range",
          name: "popupWidth",
          label: "Popup width",
          configs: {
            min: 300,
            max: 600,
            step: 10,
            unit: "px",
          },
          defaultValue: 350,
          helpText: "For desktop devices only",
        },
      ],
    },
  ],
});
