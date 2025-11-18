/**
 * Shoe size conversion utilities
 * Converts US shoe sizes to UK and EU equivalents
 */

/**
 * Convert US shoe size to UK size (Men's/Unisex)
 * Formula: UK = US - 0.5
 */
export function convertUStoUK(usSize: number): number {
  return usSize - 0.5;
}

/**
 * Convert US shoe size to EU size (Men's/Unisex)
 * Formula: EU = US + 32
 */
export function convertUStoEU(usSize: number): number {
  return usSize + 32;
}

/**
 * Parse a size string to a number
 * Returns null if the string cannot be parsed to a valid number
 */
export function parseShoeSize(sizeString: string): number | null {
  const trimmed = sizeString.trim();
  const parsed = Number.parseFloat(trimmed);
  
  if (Number.isNaN(parsed)) {
    return null;
  }
  
  return parsed;
}

/**
 * Validate if a size string represents a valid shoe size
 * Valid shoe sizes are numeric values between 3 and 18 (inclusive)
 * Supports half sizes (e.g., 7.5, 8.5)
 * Expanded range to support kids, women's, and large men's sizes
 */
export function isValidShoeSize(size: string): boolean {
  const parsed = parseShoeSize(size);
  
  if (parsed === null) {
    return false;
  }
  
  // Check if size is in valid range (3-18) - covers most shoe sizes
  return parsed >= 3 && parsed <= 18;
}

/**
 * Format a size number for display
 * Removes unnecessary decimal places for whole numbers
 */
export function formatSize(size: number): string {
  return size % 1 === 0 ? size.toString() : size.toFixed(1);
}
