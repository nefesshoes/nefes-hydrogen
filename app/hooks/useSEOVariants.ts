import { useEffect, useRef } from 'react';
import { SEOVariants, type ProductGroup, type StyleSettings } from '~/utils/seo-variants';

interface UseSEOVariantsProps {
  productId: string;
  productGroup: ProductGroup;
  styleSettings?: StyleSettings;
  customCSS?: string;
  debug?: boolean;
}

export function useSEOVariants({
  productId,
  productGroup,
  styleSettings = {},
  customCSS,
  debug = false,
}: UseSEOVariantsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<SEOVariants | null>(null);

  useEffect(() => {
    if (!containerRef.current || !productId || !productGroup) return;

    try {
      // Inject styles once
      if (!document.querySelector('[data-seo-variants-styles]')) {
        SEOVariants.injectStyles(customCSS);
        const styleMarker = document.createElement('meta');
        styleMarker.setAttribute('data-seo-variants-styles', 'true');
        document.head.appendChild(styleMarker);
      }

      // Initialize SEO Variants
      const instance = new SEOVariants(productId, productGroup, styleSettings, debug);
      instance.render(containerRef.current);
      instanceRef.current = instance;

      return () => {
        instanceRef.current = null;
      };
    } catch (error) {
      console.error('[SEO Variants] Initialization error:', error);
    }
  }, [productId, productGroup, styleSettings, customCSS, debug]);

  return containerRef;
}
