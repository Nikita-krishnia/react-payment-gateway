import type { CardType } from '../types/payment';

/** Removes all non-digit characters. */
export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/** Detects Visa, Mastercard, or Amex from the first digits. */
export function detectCardType(cardNumber: string): CardType {
  const digits = onlyDigits(cardNumber);

  if (/^3[47]/.test(digits)) return 'amex';
  if (/^4/.test(digits)) return 'visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)) {
    return 'mastercard';
  }
  return 'unknown';
}

export function getCardLength(cardType: CardType): number {
  return cardType === 'amex' ? 15 : 16;
}

export function getCvvLength(cardType: CardType): number {
  return cardType === 'amex' ? 4 : 3;
}

/** Formats digits with spaces every 4 digits (e.g. "4242 4242 4242 4242"). */
export function formatCardNumber(value: string): string {
  const digits = onlyDigits(value);
  const maxLength = getCardLength(detectCardType(digits));
  return digits.slice(0, maxLength).replace(/(\d{4})(?=\d)/g, '$1 ');
}

/** Auto-formats expiry as MM/YY while typing. */
export function formatExpiry(value: string): string {
  const digits = onlyDigits(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function formatCvv(value: string, cardType: CardType): string {
  return onlyDigits(value).slice(0, getCvvLength(cardType));
}

export function getCardBrandLabel(cardType: CardType): string {
  const labels: Record<CardType, string> = {
    visa: 'Visa',
    mastercard: 'Mastercard',
    amex: 'Amex',
    unknown: 'Card',
  };
  return labels[cardType];
}
