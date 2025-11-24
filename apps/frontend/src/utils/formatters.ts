/**
 * Currency and number formatting utilities
 * Handles formatting numbers with comma separators for user-friendly display
 */

/**
 * Format a number with comma separators (e.g., 1000000 → "1,000,000")
 */
export function formatCurrency(amount: number): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '0';
  }
  
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format a number (count, quantity, etc.) with comma separators
 * Same as formatCurrency but semantically clearer for non-currency values
 */
export function formatNumber(value: number | string | undefined | null): string {
  if (value === undefined || value === null || value === '') return '0';
  const numValue = typeof value === 'number' ? value : parseFloat(String(value));
  if (isNaN(numValue) || numValue === null || numValue === undefined) return '0';
  return numValue.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

/**
 * Format currency with IQD symbol
 */
export function formatCurrencyWithSymbol(amount: number): string {
  return `${formatCurrency(amount)} IQD`;
}

/**
 * Parse a formatted currency string back to a number (e.g., "1,000,000" → 1000000)
 */
export function parseCurrency(formattedString: string): number {
  if (!formattedString || formattedString.trim() === '') {
    return 0;
  }
  
  // Remove all non-digit characters except decimal point
  const cleanString = formattedString.replace(/[^\d.]/g, '');
  
  const parsed = parseFloat(cleanString);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Format a number for input field display (real-time formatting)
 * This handles cursor position preservation
 */
export function formatForInput(value: string, cursorPosition: number): {
  formattedValue: string;
  newCursorPosition: number;
} {
  // Remove all non-digit characters
  const digitsOnly = value.replace(/\D/g, '');
  
  // Format with commas
  const formatted = formatCurrency(parseInt(digitsOnly) || 0);
  
  // Calculate new cursor position
  // Count commas before the original cursor position
  const commasBeforeCursor = (value.substring(0, cursorPosition).match(/,/g) || []).length;
  const digitsBeforeCursor = value.substring(0, cursorPosition).replace(/\D/g, '').length;
  
  // Count commas in the formatted string before the same number of digits
  let newCursorPos = 0;
  let digitCount = 0;
  
  for (let i = 0; i < formatted.length; i++) {
    if (formatted[i] === ',') {
      newCursorPos++;
    } else {
      digitCount++;
      newCursorPos++;
      if (digitCount === digitsBeforeCursor) {
        break;
      }
    }
  }
  
  return {
    formattedValue: formatted,
    newCursorPosition: newCursorPos
  };
}

/**
 * Format date for display in Arabic context
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Format date and time for display
 */
export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

/**
 * Format Arabic month name
 */
export function formatArabicMonth(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('ar-IQ', { month: 'long' });
}

/**
 * Format period date range
 */
export function formatPeriodDate(dateString: string): string {
  const date = new Date(dateString);
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}
