/**
 * SEO Variants for Hydrogen
 * Handles variant picker rendering and navigation for SEO-optimized product variants
 * @version 3.0-HYDROGEN
 */

export interface OptionValue {
  id: string | number;
  name: string;
  color?: string;
  image?: string;
}

export interface Option {
  id: string | number;
  name: string;
  option_type?: string;
  option_values: OptionValue[];
}

export interface Variant {
  shopify_id: string;
  shopify_product_url: string;
  option_value_ids: (string | number)[];
  disabled?: boolean;
}

export interface ProductGroup {
  options: Option[];
  variants: Variant[];
}
 
export interface StyleSettings {
  redirectDisabledValues?: boolean;
  showSelectedOptionName?: boolean;
  imageShowSelectedOptionName?: boolean;
  colorShowSelectedOptionName?: boolean;
  dropdownShowSelectedOptionName?: boolean;
  disabledStyling?: string;
  imageDisabledStyling?: string;
  colorDisabledStyling?: string;
  dropdownDisabledStyling?: string;
  imageShowValueTooltip?: boolean;
  enableImageCarousel?: boolean;
  imageCarouselLimit?: number;
  enableColorCarousel?: boolean;
  colorCarouselLimit?: number;
}

export class SEOVariants {
  private DEBUG: boolean;
  private productId: string;
  private productGroup: ProductGroup;
  private activeVariant: Variant;
  private styleSettings: StyleSettings;
  private filteredDisabledValues: (string | number)[];
  private containerElement: HTMLElement | null = null;

  constructor(
    productId: string,
    productGroup: ProductGroup,
    styleSettings: StyleSettings = {},
    debug = false
  ) {
    this.DEBUG = debug;
    this.productId = productId;
    this.productGroup = productGroup;
    this.styleSettings = styleSettings;

    const activeVariant = productGroup.variants.find(
      v => v.shopify_id === `gid://shopify/Product/${productId}`
    );
    
    if (!activeVariant) {
      throw new Error('Active variant not found');
    }
    
    this.activeVariant = activeVariant;
    this.filteredDisabledValues = this.calculateDisabledValues();
  }

  private log(...args: any[]) {
    if (this.DEBUG) console.log('[SEO Variants]', ...args);
  }

  private normalizeId(id: string | number): string | number {
    return typeof id === 'string' && /^\d+$/.test(id) ? Number(id) : id;
  }

  private safeBool(v: any): boolean {
    return typeof v === 'boolean' ? v : String(v).toLowerCase() === 'true';
  }

  private getSetting<K extends keyof StyleSettings>(
    key: K,
    fallback: StyleSettings[K]
  ): StyleSettings[K] {
    return key in this.styleSettings ? this.styleSettings[key] : fallback;
  }

  private calculateDisabledValues(): (string | number)[] {
    const inactiveCombinations = this.productGroup.variants.filter(
      v => v.disabled || !v.shopify_product_url || !v.shopify_id
    );

    if (!inactiveCombinations.length) return [];

    const activeValueIds = this.activeVariant.option_value_ids.map(id => this.normalizeId(id));

    if (this.productGroup.options.length === 1) {
      return [...new Set(inactiveCombinations.flatMap(v => 
        v.option_value_ids.map(id => this.normalizeId(id))
      ))];
    }

    const matchingDisabled = inactiveCombinations.filter(ic => {
      const ids = ic.option_value_ids.map(id => this.normalizeId(id));
      const diff = ids.filter(id => !activeValueIds.includes(id));
      return diff.length === 1 && ids.length === activeValueIds.length;
    });

    return [...new Set(matchingDisabled.flatMap(v =>
      v.option_value_ids
        .filter(id => !activeValueIds.includes(this.normalizeId(id)))
        .map(id => this.normalizeId(id))
    ))];
  }

  private renderOption(option: Option): string {
    let optionType = option.option_type;
    if (optionType === 'color' || optionType === 'color swatch' || optionType === 'color-swatch') {
      optionType = 'color-swatch';
    }

    const optionIndex = this.productGroup.options.findIndex(opt => opt.id === option.id);
    const isLastOption = optionIndex === this.productGroup.options.length - 1;
    const redirectDisabled = this.safeBool(this.getSetting('redirectDisabledValues', false));
    const shouldShowDisabled = !redirectDisabled || (redirectDisabled && isLastOption);

    const activeValue = option.option_values.find(v =>
      this.activeVariant.option_value_ids.includes(v.id)
    );
    const activeValueName = activeValue?.name || '';

    const showSelected = this.safeBool(this.getSetting('showSelectedOptionName', false)) ||
      (optionType === 'image' && this.safeBool(this.getSetting('imageShowSelectedOptionName', false))) ||
      (optionType === 'color-swatch' && this.safeBool(this.getSetting('colorShowSelectedOptionName', false))) ||
      (optionType === 'dropdown' && this.safeBool(this.getSetting('dropdownShowSelectedOptionName', false)));

    const label = `<p><span class="seo-variants__label is-style-${optionType}">${option.name}${showSelected && activeValueName ? `: ${activeValueName}` : ''}</span></p>`;

    if (optionType === 'button' || !optionType) {
      return this.renderButtonOption(option, label, shouldShowDisabled);
    }

    if (optionType === 'image' || optionType === 'color-swatch') {
      return this.renderSwatchOption(option, label, optionType, shouldShowDisabled);
    }

    if (optionType === 'dropdown') {
      return this.renderDropdownOption(option, label, shouldShowDisabled, redirectDisabled);
    }

    return '';
  }

  private renderButtonOption(option: Option, label: string, shouldShowDisabled: boolean): string {
    const disabledStyling = this.getSetting('disabledStyling', 'grey_out');
    const items = option.option_values.map(value => {
      const isActive = this.activeVariant.option_value_ids.includes(value.id);
      const isDisabled = this.filteredDisabledValues.includes(this.normalizeId(value.id));
      const status = isActive ? 'active' : (isDisabled && shouldShowDisabled) ? 'inactive' : 'regular';
      return `<li class="seo-variants__item ${status}"><button type="button" class="seo-variants__button ${status}" data-option-id="${option.id}" id="${value.id}">${value.name}</button></li>`;
    }).join('');

    return `${label}<div class="option-picker-preview disabled-${disabledStyling}"><ul class="seo-variants__list is-style-button">${items}</ul></div>`;
  }

  private renderSwatchOption(option: Option, label: string, optionType: string, shouldShowDisabled: boolean): string {
    const isColor = optionType === 'color-swatch';
    const enableCarousel = isColor 
      ? this.safeBool(this.getSetting('enableColorCarousel', false))
      : this.safeBool(this.getSetting('enableImageCarousel', false));
    const carouselLimit = isColor
      ? parseInt(String(this.getSetting('colorCarouselLimit', 5)), 10)
      : parseInt(String(this.getSetting('imageCarouselLimit', 5)), 10);
    const disabledClass = isColor
      ? this.getSetting('colorDisabledStyling', 'grey_out')
      : this.getSetting('imageDisabledStyling', 'grey_out');
    const showCarousel = enableCarousel && option.option_values.length > carouselLimit;
    const listClass = isColor ? 'is-style-color-swatch' : 'is-style-image';
    const imageShowValueTooltip = this.getSetting('imageShowValueTooltip', false);

    const renderSwatch = (value: OptionValue) => isColor
      ? `<span class="seo-variants__color" style="background-color:${value.color};display:block;width:100%;height:100%"></span>`
      : `<img src="${value.image}" alt="${value.name}" style="width:100%;height:100%">`;

    let html = `${label}<div class="option-picker-preview disabled-${disabledClass}">`;

    if (showCarousel) {
      const items = option.option_values.map((value, i) => {
        const isActive = this.activeVariant.option_value_ids.includes(value.id);
        const isDisabled = this.filteredDisabledValues.includes(this.normalizeId(value.id));
        const status = isActive ? 'active' : (isDisabled && shouldShowDisabled) ? 'inactive' : 'regular';
        const tooltip = imageShowValueTooltip ? `data-tooltip="${value.name}"` : '';
        const display = i < carouselLimit ? 'inline-block' : 'none';
        return `<li class="seo-variants__item ${status}" style="display:${display}" ${tooltip} data-index="${i}"><div class="swatch-border ${status}"><button type="button" class="seo-variants__button ${status}" data-option-id="${option.id}" id="${value.id}">${renderSwatch(value)}</button></div></li>`;
      }).join('');

      html += `<div class="carousel-container"><button type="button" class="carousel-nav carousel-prev" data-option-id="${option.id}" data-direction="left">←</button><ul class="seo-variants__list ${listClass}" data-current-position="0" data-limit="${carouselLimit}">${items}</ul><button type="button" class="carousel-nav carousel-next" data-option-id="${option.id}" data-direction="right">→</button></div>`;
    } else {
      const items = option.option_values.map(value => {
        const isActive = this.activeVariant.option_value_ids.includes(value.id);
        const isDisabled = this.filteredDisabledValues.includes(this.normalizeId(value.id));
        const status = isActive ? 'active' : (isDisabled && shouldShowDisabled) ? 'inactive' : 'regular';
        const tooltip = imageShowValueTooltip ? `data-tooltip="${value.name}"` : '';
        return `<li class="seo-variants__item ${status}" style="display:inline-block;" ${tooltip}><div class="swatch-border ${status}"><button type="button" class="seo-variants__button ${status}" data-option-id="${option.id}" id="${value.id}">${renderSwatch(value)}</button></div></li>`;
      }).join('');

      html += `<ul class="seo-variants__list ${listClass}">${items}</ul>`;
    }

    return html + '</div>';
  }

  private renderDropdownOption(option: Option, label: string, shouldShowDisabled: boolean, redirectDisabled: boolean): string {
    const dropdownDisabledStyling = this.getSetting('dropdownDisabledStyling', 'grey_out');
    const selectedOption = option.option_values.find(val =>
      this.activeVariant.option_value_ids.includes(val.id)
    ) || option.option_values[0];

    const options = option.option_values.map(value => {
      const isActive = this.activeVariant.option_value_ids.includes(value.id);
      const isDisabled = this.filteredDisabledValues.includes(this.normalizeId(value.id));
      const status = isActive ? 'active' : (isDisabled && shouldShowDisabled && !redirectDisabled) ? 'disabled' : (isDisabled && shouldShowDisabled) ? 'inactive' : '';
      return `<div class="seo-variants__option ${status}" data-option-id="${option.id}" data-value-id="${value.id}">${value.image ? `<img src="${value.image}" alt="${value.name}">` : ''}<span>${value.name}</span></div>`;
    }).join('');

    return `${label}<div class="option-picker-preview disabled-${dropdownDisabledStyling}"><ul class="seo-variants__list is-style-dropdown"><li class="seo-variants__item"><div class="seo-variants__dropdown" data-option-id="${option.id}"><div class="seo-variants__selected-value"><div class="selected-value-content">${selectedOption.image ? `<img src="${selectedOption.image}" alt="${selectedOption.name}">` : ''}<span>${selectedOption.name}</span></div><span class="Polaris-Icon" style="display:inline-block;width:1em;height:1em;fill:currentColor;"><svg viewBox="0 0 20 20" class="Polaris-Icon__Svg" focusable="false" aria-hidden="true" style="display:block;width:100%;height:100%;"><path fill-rule="evenodd" d="M5.72 8.47a.75.75 0 0 1 1.06 0l3.47 3.47 3.47-3.47a.75.75 0 1 1 1.06 1.06l-4 4a.75.75 0 0 1-1.06 0l-4-4a.75.75 0 0 1 0-1.06Z"></path></svg></span></div><div class="seo-variants__options" style="display:none;">${options}</div></div></li></ul></div>`;
  }

  public render(container: HTMLElement | string): void {
    const element = typeof container === 'string' 
      ? document.querySelector(container) 
      : container;

    if (!element) {
      throw new Error('Container element not found');
    }

    this.containerElement = element as HTMLElement;
    const html = this.productGroup.options.map(opt => this.renderOption(opt)).join('');
    this.containerElement.innerHTML = html;
    this.containerElement.classList.add('loaded');
    this.attachEventHandlers();
    this.log('Rendered options');
  }

  private attachEventHandlers(): void {
    if (!this.containerElement) return;

    this.containerElement.querySelectorAll('.seo-variants__button, .seo-variants__option').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (btn.classList.contains('seo-variants__option')) {
          this.handleDropdownOptionClick(btn as HTMLElement, e);
        } else {
          this.handlePickerClick(btn as HTMLElement, e);
        }
      });
    });

    this.containerElement.querySelectorAll('.seo-variants__dropdown .seo-variants__selected-value').forEach(sel => {
      sel.addEventListener('click', () => {
        const dropdown = sel.closest('.seo-variants__dropdown') as HTMLElement;
        this.toggleDropdown(dropdown);
      });
    });

    document.addEventListener('click', (e) => {
      this.containerElement?.querySelectorAll('.seo-variants__dropdown').forEach(drop => {
        if (!drop.contains(e.target as Node)) {
          this.closeDropdown(drop as HTMLElement);
        }
      });
    });

    this.containerElement.querySelectorAll('.carousel-nav').forEach(btn => {
      btn.addEventListener('click', () => this.handleCarouselNavigation(btn as HTMLElement));
    });

    this.containerElement.querySelectorAll('.seo-variants__list[data-current-position]').forEach(list => {
      this.initializeCarousel(list as HTMLElement);
    });
  }

  private handlePickerClick(button: HTMLElement, event: Event): void {
    event.stopPropagation();
    const valueId = button.id;
    const optionId = button.getAttribute('data-option-id');
    if (!optionId) return;

    const optionIndex = this.productGroup.options.findIndex(opt =>
      this.normalizeId(opt.id) === this.normalizeId(optionId)
    );
    const isLastOption = optionIndex === this.productGroup.options.length - 1;
    const isActiveValue = this.activeVariant.option_value_ids
      .map(id => this.normalizeId(id))
      .includes(this.normalizeId(valueId));
    const redirectDisabled = this.safeBool(this.getSetting('redirectDisabledValues', false));

    if ((isLastOption && isActiveValue) || (!isLastOption && button.classList.contains('active') && !redirectDisabled)) {
      return;
    }

    if ((button.classList.contains('inactive') || (button as HTMLButtonElement).disabled) && !redirectDisabled) {
      return;
    }

    this.updateActiveState(optionId, valueId);

    if (redirectDisabled) {
      const variant = this.findValidVariantWithOptionValue(optionId, valueId);
      return this.redirectToVariant(variant);
    }

    const selectedValues = this.getSelectedValues(optionId, valueId);
    const variant = this.findMatchingVariant(selectedValues);
    this.redirectToVariant(variant);
  }

  private handleDropdownOptionClick(optionEl: HTMLElement, event: Event): void {
    event.stopPropagation();
    const optionId = optionEl.getAttribute('data-option-id');
    const valueId = optionEl.getAttribute('data-value-id');
    if (!optionId || !valueId) return;

    const optionIndex = this.productGroup.options.findIndex(opt =>
      this.normalizeId(opt.id) === this.normalizeId(optionId)
    );
    const isLastOption = optionIndex === this.productGroup.options.length - 1;
    const isActiveValue = this.activeVariant.option_value_ids
      .map(id => this.normalizeId(id))
      .includes(this.normalizeId(valueId));
    const redirectDisabled = this.safeBool(this.getSetting('redirectDisabledValues', false));

    if ((isLastOption && isActiveValue) || ((optionEl.classList.contains('disabled') || optionEl.classList.contains('inactive')) && !redirectDisabled)) {
      return;
    }

    this.updateDropdownDisplay(optionEl);
    const dropdown = optionEl.closest('.seo-variants__dropdown') as HTMLElement;
    this.closeDropdown(dropdown);

    if (redirectDisabled) {
      const variant = this.findValidVariantWithOptionValue(optionId, valueId);
      return this.redirectToVariant(variant);
    }

    const selectedValues = this.getSelectedValues(optionId, valueId);
    const variant = this.findMatchingVariant(selectedValues);
    this.redirectToVariant(variant);
  }

  private updateActiveState(optionId: string, valueId: string): void {
    if (!this.containerElement) return;

    this.containerElement.querySelectorAll(`.seo-variants__button[data-option-id="${optionId}"]`).forEach(btn => {
      btn.classList.remove('active');
    });
    this.containerElement.querySelectorAll('.seo-variants__item').forEach(item => {
      item.classList.remove('active');
    });

    const btn = this.containerElement.querySelector(`.seo-variants__button[data-option-id="${optionId}"][id="${valueId}"]`);
    if (btn) btn.classList.add('active');

    const item = btn?.closest('.seo-variants__item');
    if (item) item.classList.add('active');
  }

  private updateDropdownDisplay(optionEl: HTMLElement): void {
    const dropdown = optionEl.closest('.seo-variants__dropdown');
    const selectedValueElem = dropdown?.querySelector('.selected-value-content span');
    const optionText = optionEl.querySelector('span')?.textContent;
    if (selectedValueElem && optionText) {
      selectedValueElem.textContent = optionText;
    }
  }

  private toggleDropdown(dropdown: HTMLElement): void {
    const options = dropdown.querySelector('.seo-variants__options') as HTMLElement;
    if (options) {
      options.style.display = options.style.display === 'block' ? 'none' : 'block';
    }
  }

  private closeDropdown(dropdown: HTMLElement): void {
    const options = dropdown.querySelector('.seo-variants__options') as HTMLElement;
    if (options) options.style.display = 'none';
  }

  private getSelectedValues(optionId: string, valueId: string): (string | number)[] {
    if (!this.containerElement) return [];

    const selected = new Map<string | number, string | number>();

    this.productGroup.options.forEach(option => {
      const oid = this.normalizeId(option.id);
      if (oid === this.normalizeId(optionId)) {
        selected.set(oid, this.normalizeId(valueId));
        return;
      }

      let selId: string | number | null = null;
      const dropdown = this.containerElement?.querySelector(`.seo-variants__dropdown[data-option-id="${option.id}"]`);
      
      if (dropdown) {
        const sel = dropdown.querySelector('.selected-value-content span');
        if (sel) {
          const txt = sel.textContent?.trim();
          const val = option.option_values.find(v => v.name === txt);
          if (val) selId = val.id;
        }
      } else {
        const btn = this.containerElement?.querySelector(`.seo-variants__item.active button[data-option-id="${option.id}"]`);
        if (btn) selId = btn.id;
      }

      if (selId) {
        selected.set(oid, this.normalizeId(selId));
      } else {
        const activeVal = this.activeVariant.option_value_ids.find(val =>
          option.option_values.some(optVal => this.normalizeId(optVal.id) === this.normalizeId(val))
        );
        if (activeVal) selected.set(oid, this.normalizeId(activeVal));
      }
    });

    return Array.from(selected.values());
  }

  private findMatchingVariant(selectedValues: (string | number)[]): Variant | null {
    return this.productGroup.variants.find(variant =>
      selectedValues.every(valId =>
        variant.option_value_ids.map(id => this.normalizeId(id)).includes(valId)
      ) && !variant.disabled && variant.shopify_product_url
    ) || null;
  }

  private findValidVariantWithOptionValue(optionId: string, valueId: string): Variant | null {
    if (!this.containerElement) return null;

    const selected = new Map<string | number, string | number>();

    this.productGroup.options.forEach(option => {
      const oid = this.normalizeId(option.id);
      if (oid === this.normalizeId(optionId)) {
        selected.set(oid, this.normalizeId(valueId));
        return;
      }

      let selId: string | number | null = null;
      const dropdown = this.containerElement?.querySelector(`.seo-variants__dropdown[data-option-id="${option.id}"]`);
      
      if (dropdown) {
        const sel = dropdown.querySelector('.selected-value-content span');
        if (sel) {
          const txt = sel.textContent?.trim();
          const val = option.option_values.find(v => v.name === txt);
          if (val) selId = val.id;
        }
      } else {
        const btn = this.containerElement?.querySelector(`.seo-variants__item.active button[data-option-id="${option.id}"]`);
        if (btn) selId = btn.id;
      }

      if (selId) {
        selected.set(oid, this.normalizeId(selId));
      }
    });

    // Try direct match
    for (const variant of this.productGroup.variants) {
      if (variant.disabled || !variant.shopify_product_url) continue;
      if (Array.from(selected.entries()).every(([, vid]) =>
        variant.option_value_ids.some(variantValId => this.normalizeId(variantValId) === vid)
      )) {
        return variant;
      }
    }

    // Fallback
    return this.productGroup.variants.find(v => !v.disabled && v.shopify_product_url) || null;
  }

  private redirectToVariant(variant: Variant | null): void {
    if (!variant) return;

    const basePath = window.location.pathname.split('/products')[0];
    const redirectUrl = `${window.location.origin}${basePath}/products/${variant.shopify_product_url}`;

    if (this.containerElement) {
      const event = new CustomEvent('seoVariantsSelected', {
        bubbles: true,
        detail: { selectedVariant: variant, redirectUrl }
      });
      this.containerElement.dispatchEvent(event);
      setTimeout(() => { window.location.href = redirectUrl; }, 50);
    } else {
      window.location.href = redirectUrl;
    }
  }

  private handleCarouselNavigation(btn: HTMLElement): void {
    const direction = btn.getAttribute('data-direction');
    const carousel = btn.closest('.carousel-container');
    if (!carousel) return;

    const list = carousel.querySelector('.seo-variants__list') as HTMLElement;
    if (!list) return;

    let pos = parseInt(list.getAttribute('data-current-position') || '0', 10);
    const limit = parseInt(list.getAttribute('data-limit') || '5', 10);
    const items = list.querySelectorAll('.seo-variants__item');
    const total = items.length;

    const newPos = direction === 'left' 
      ? Math.max(0, pos - 1) 
      : Math.min(total - limit, pos + 1);

    if (newPos !== pos) {
      list.setAttribute('data-current-position', String(newPos));

      items.forEach((item, i) => {
        (item as HTMLElement).style.display = (i >= newPos && i < newPos + limit) ? 'inline-block' : 'none';
      });

      const prev = carousel.querySelector('.carousel-prev') as HTMLElement;
      const next = carousel.querySelector('.carousel-next') as HTMLElement;

      if (prev) {
        prev.classList.toggle('disabled', newPos === 0);
        prev.style.opacity = newPos === 0 ? '0.4' : '1';
        prev.style.cursor = newPos === 0 ? 'default' : 'pointer';
      }

      if (next) {
        next.classList.toggle('disabled', newPos >= total - limit);
        next.style.opacity = newPos >= total - limit ? '0.4' : '1';
        next.style.cursor = newPos >= total - limit ? 'default' : 'pointer';
      }

      this.log(`Carousel navigated to position ${newPos}`);
    }
  }

  private initializeCarousel(list: HTMLElement): void {
    const limit = parseInt(list.getAttribute('data-limit') || '5', 10);
    const items = list.querySelectorAll('.seo-variants__item');
    const total = items.length;

    if (total <= limit) return;

    let activeIndex = 0;
    items.forEach((item, i) => {
      if (item.classList.contains('active')) activeIndex = i;
    });

    let startPos = Math.max(0, activeIndex - Math.floor(limit / 2));
    startPos = Math.min(startPos, Math.max(0, total - limit));

    list.setAttribute('data-current-position', String(startPos));

    items.forEach((item, i) => {
      (item as HTMLElement).style.display = (i >= startPos && i < startPos + limit) ? 'inline-block' : 'none';
    });

    const carousel = list.closest('.carousel-container');
    if (carousel) {
      const prev = carousel.querySelector('.carousel-prev') as HTMLElement;
      const next = carousel.querySelector('.carousel-next') as HTMLElement;

      if (prev) {
        prev.classList.toggle('disabled', startPos === 0);
        prev.style.opacity = startPos === 0 ? '0.4' : '1';
        prev.style.cursor = startPos === 0 ? 'default' : 'pointer';
      }

      if (next) {
        next.classList.toggle('disabled', startPos >= total - limit);
        next.style.opacity = startPos >= total - limit ? '0.4' : '1';
        next.style.cursor = startPos >= total - limit ? 'default' : 'pointer';
      }

      this.log(`Initialized carousel with ${total} items, starting at position ${startPos}`);
    }
  }

  public static injectStyles(customCSS?: string): void {
    const baseCSS = `
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      #variant-picker-content.loaded { animation: fadeIn 0.3s ease-in; }
      #seo-variants { display: block !important; visibility: visible !important; }
      #variant-picker-content { display: block !important; visibility: visible !important; opacity: 1 !important; }
    `;

    const style = document.createElement('style');
    style.textContent = baseCSS + (customCSS || '');
    document.head.appendChild(style);
  }
}
