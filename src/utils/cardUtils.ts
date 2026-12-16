import type { CardType } from '../types/payment';

/**
 * Keeps only numeric digits from user input.
 */
export function stripNonDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Detects card brand from the leading digits of the card number.
 */
export function detectCardType(cardNumber: string): CardType {
  const digits = stripNonDigits(cardNumber);

  if (!digits) {
    return 'unknown';
  }

  // Amex starts with 34 or 37
  if (/^3[47]/.test(digits)) {
    return 'amex';
  }

  // Visa starts with 4
  if (/^4/.test(digits)) {
    return 'visa';
  }

  // Mastercard starts with 51-55 or 2221-2720
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)) {
    return 'mastercard';
  }

  return 'unknown';
}

/**
 * Expected card number length: 15 digits for Amex, 16 for others.
 */
export function getExpectedCardLength(cardType: CardType): number {
  return cardType === 'amex' ? 15 : 16;
}

/**
 * Expected CVV length: 4 digits for Amex, 3 for others.
 */
export function getExpectedCvvLength(cardType: CardType): number {
  return cardType === 'amex' ? 4 : 3;
}

/**
 * Formats a card number with a space after every 4 digits (e.g. "4242 4242 4242 4242").
 */
export function formatCardNumber(value: string): string {
  const digits = stripNonDigits(value);
  const cardType = detectCardType(digits);
  const maxLength = getExpectedCardLength(cardType);
  const trimmed = digits.slice(0, maxLength);

  return trimmed.replace(/(\d{4})(?=\d)/g, '$1 ');
}

/**
 * Formats expiry date input into MM/YY as the user types.
 */
export function formatExpiryInput(value: string): string {
  const digits = stripNonDigits(value).slice(0, 4);

  if (digits.length <= 2) {
    return digits;
  }

  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

/**
 * Formats CVV input to digits only, capped at 3 or 4 based on card type.
 */
export function formatCvvInput(value: string, cardType: CardType): string {
  const maxLength = getExpectedCvvLength(cardType);
  return stripNonDigits(value).slice(0, maxLength);
}

/**
 * Masks all but the last 4 digits for display in results and history.
 */
export function getLast4Digits(cardNumber: string): string {
  const digits = stripNonDigits(cardNumber);
  return digits.slice(-4);
}

/**
 * Human-friendly label for a card brand badge.
 */
export function getCardBrandLabel(cardType: CardType): string {
  switch (cardType) {
    case 'visa':
      return 'Visa';
    case 'mastercard':
      return 'Mastercard';
    case 'amex':
      return 'Amex';
    default:
      return 'Card';
  }
}
