import type { PaymentFormValues } from '../types/payment';
import {
  detectCardType,
  getCardLength,
  getCvvLength,
  onlyDigits,
} from './cardUtils';

/**
 * Validates a single field and returns an error message or undefined if valid.
 */
export function validateField(
  field: keyof PaymentFormValues,
  values: PaymentFormValues,
): string | undefined {
  if (field === 'cardholderName') {
    if (!values.cardholderName.trim()) return 'Cardholder name is required.';
    if (values.cardholderName.trim().length < 2) {
      return 'Enter at least 2 characters.';
    }
    return undefined;
  }

  if (field === 'cardNumber') {
    const digits = onlyDigits(values.cardNumber);
    if (!digits) return 'Card number is required.';

    const expected = getCardLength(detectCardType(digits));
    if (digits.length < expected) {
      return `Enter a ${expected}-digit card number.`;
    }
    return undefined;
  }

  if (field === 'expiry') {
    const match = /^(\d{2})\/(\d{2})$/.exec(values.expiry.trim());
    if (!values.expiry.trim()) return 'Expiry date is required.';
    if (!match) return 'Use MM/YY format.';

    const month = Number(match[1]);
    const year = Number(match[2]);
    if (month < 1 || month > 12) return 'Month must be between 01 and 12.';

    const now = new Date();
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;
    if (year < currentYear || (year === currentYear && month < currentMonth)) {
      return 'Card has expired.';
    }
    return undefined;
  }

  if (field === 'cvv') {
    const digits = onlyDigits(values.cvv);
    const expected = getCvvLength(detectCardType(values.cardNumber));
    if (!digits) return 'CVV is required.';
    if (digits.length !== expected) return `CVV must be ${expected} digits.`;
    return undefined;
  }

  if (field === 'amount') {
    const value = Number(values.amount);
    if (!values.amount.trim()) return 'Amount is required.';
    if (!Number.isFinite(value) || value <= 0) {
      return 'Enter an amount greater than 0.';
    }
    return undefined;
  }

  return undefined;
}

const VALIDATED_FIELDS: Array<keyof PaymentFormValues> = [
  'cardholderName',
  'cardNumber',
  'expiry',
  'cvv',
  'amount',
];

/** Returns true when every required payment field has no error. */
export function isFormValid(values: PaymentFormValues): boolean {
  return VALIDATED_FIELDS.every((field) => !validateField(field, values));
}
