/**
 * Format a number with thousand separators for readability.
 * @param n - The number to format
 * @param decimals - Number of decimal places (default: 2)
 */
export function formatNumber(n: number, decimals = 2): string {
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
