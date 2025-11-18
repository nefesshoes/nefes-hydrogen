import { createSchema, useParentInstance } from "@weaverse/hydrogen";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import { useState } from "react";
import type { FeaturedProductsQuery } from "storefront-api.generated";
import { Swiper, SwiperSlide, useSwiper } from "swiper/react";
import { Navigation, Pagination, Scrollbar, A11y } from 'swiper/modules';
import { Image } from "~/components/image";
import { Link } from "~/components/link";
import { SimpleProductCard } from "./simple-product-card";
// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/scrollbar';

const variants = cva("", {
  variants: {
    gap: {
      8: "gap-2",
      12: "gap-3",
      16: "gap-4",
      20: "gap-5",
      24: "gap-6",
      28: "gap-7",
      32: "gap-8",
    },
  },
  defaultVariants: {
    gap: 16,
  },
});

interface ContentProps extends VariantProps<typeof variants> {
  ref?: React.Ref<HTMLDivElement>;
}

function ImageWithProductsContent(props: ContentProps) {
  const { gap, ref, ...rest } = props;
  const parent = useParentInstance();
  const products: FeaturedProductsQuery["featuredProducts"] =
    parent.data?.loaderData?.products;
  const {
    heading,
    viewAllText,
    viewAllLink,
    featuredImage,
    featuredImageLink,
  } = parent.data;

  return (
    <div
      ref={ref}
      {...rest}
      className="relative mx-auto h-full w-full max-w-(--page-width) py-8 md:py-12 lg:py-16 space-y-4 lg:space-y-8 overflow-hidden"
    >
      {/* Header with title and view all link */}
      <div className="flex items-center justify-between">
        {heading && <h2 className="text-2xl font-bold">{heading}</h2>}
        {viewAllLink && viewAllText && (
          <Link
            to={viewAllLink}
            className="text-sm font-medium hover:underline"
          >
            {viewAllText}
          </Link>
        )}
      </div>

      {/* Main content: Featured image on left, products slider on right */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[350px_1fr]">
        {/* Featured Image - 350x530 */}
        {featuredImage && (
          <div className="relative h-[530px] w-full overflow-hidden rounded-lg bg-gray-100 lg:w-[350px]">
            {featuredImageLink ? (
              <Link to={featuredImageLink} className="block h-full w-full">
                <Image
                  data={featuredImage}
                  sizes="(min-width: 1024px) 350px, 100vw"
                  className="h-full w-full object-cover"
                  alt={featuredImage.altText || "Featured product"}
                />
              </Link>
            ) : (
              <Image
                data={featuredImage}
                sizes="(min-width: 1024px) 350px, 100vw"
                className="h-full w-full object-cover"
                alt={featuredImage.altText || "Featured product"}
              />
            )}
          </div>
        )}

        {/* Products Slider with Swiper */}
        <div className="relative lg:w-[1000px]">
          <Swiper
            modules={[Navigation, Scrollbar, A11y]}
            spaceBetween={gap || 24}
            slidesPerView={4}
            slidesPerGroup={4} // Her kaydırma işleminde 4 ürün kaydır
            navigation
            scrollbar={{ draggable: true }}
            breakpoints={{
              0: {
                slidesPerView: 1,
                slidesPerGroup: 1,
              },
              640: {
                slidesPerView: 2,
                slidesPerGroup: 2,
              },
              1024: {
                slidesPerView: 4,
                slidesPerGroup: 4,
              },
            }}
            className="!pb-12"
          >
            {products?.nodes?.map((product) => (
              <SwiperSlide key={product.handle} className="!w-[225px]">
                <SimpleProductCard product={product} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </div>
  );
}

export default ImageWithProductsContent;

export const schema = createSchema({
  type: "image-with-products-content",
  title: "Content",
  settings: [
    {
      group: "Product items",
      inputs: [
        {
          type: "range",
          name: "gap",
          label: "Items gap",
          configs: {
            min: 8,
            max: 32,
            step: 4,
          },
          defaultValue: 16,
        },
      ],
    },
  ],
});
