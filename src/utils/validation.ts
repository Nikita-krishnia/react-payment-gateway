import type {
  PaymentFormErrors,
  PaymentFormValues,
} from '../types/payment';
import {
  detectCardType,
  getExpectedCardLength,
  getExpectedCvvLength,
  stripNonDigits,
} from './cardUtils';

/**
 * Validates cardholder name.
 */
export function validateCardholderName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Cardholder name is required.';
  }
  if (trimmed.length < 2) {
    return 'Enter at least 2 characters.';
  }
  if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) {
    return 'Name can only contain letters, spaces, dots, hyphens, or apostrophes.';
  }
  return undefined;
}

/**
 * Validates card number digit count based on detected card brand.
 */
export function validateCardNumber(cardNumber: string): string | undefined {
  const digits = stripNonDigits(cardNumber);
  if (!digits) {
    return 'Card number is required.';
  }

  const cardType = detectCardType(digits);
  const expectedLength = getExpectedCardLength(cardType);

  if (digits.length < expectedLength) {
    return `Enter a valid ${expectedLength}-digit card number.`;
  }

  return undefined;
}

/**
 * Validates MM/YY format and rejects expired months.
 */
export function validateExpiry(expiry: string): string | undefined {
  const trimmed = expiry.trim();
  if (!trimmed) {
    return 'Expiry date is required.';
  }

  const match = /^(\d{2})\/(\d{2})$/.exec(trimmed);
  if (!match) {
    return 'Use MM/YY format.';
  }

  const month = Number(match[1]);
  const yearTwoDigits = Number(match[2]);

  if (month < 1 || month > 12) {
    return 'Month must be between 01 and 12.';
  }

  const now = new Date();
  const currentYearTwoDigits = now.getFullYear() % 100;
  const currentMonth = now.getMonth() + 1;

  // Cards remain valid through the end of their expiry month
  if (
    yearTwoDigits < currentYearTwoDigits ||
    (yearTwoDigits === currentYearTwoDigits && month < currentMonth)
  ) {
    return 'Card has expired. Enter a future date.';
  }

  return undefined;
}

/**
 * Validates CVV length (4 digits for Amex, 3 digits otherwise).
 */
export function validateCvv(
  cvv: string,
  cardNumber: string,
): string | undefined {
  const digits = stripNonDigits(cvv);
  if (!digits) {
    return 'CVV is required.';
  }

  const cardType = detectCardType(cardNumber);
  const expectedLength = getExpectedCvvLength(cardType);

  if (digits.length !== expectedLength) {
    return cardType === 'amex'
      ? 'Amex CVV must be 4 digits.'
      : 'CVV must be 3 digits.';
  }

  return undefined;
}

/**
 * Validates payment amount (> 0, numeric, up to 2 decimal places).
 */
export function validateAmount(amount: string): string | undefined {
  const trimmed = amount.trim();
  if (!trimmed) {
    return 'Amount is required.';
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 'Enter an amount greater than 0.';
  }

  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return 'Amount can have at most 2 decimal places.';
  }

  return undefined;
}

/**
 * Validates a single field by name so real-time and on-blur checks stay uniform.
 */
export function validateField(
  field: keyof PaymentFormValues,
  values: PaymentFormValues,
): string | undefined {
  switch (field) {
    case 'cardholderName':
      return validateCardholderName(values.cardholderName);
    case 'cardNumber':
      return validateCardNumber(values.cardNumber);
    case 'expiry':
      return validateExpiry(values.expiry);
    case 'cvv':
      return validateCvv(values.cvv, values.cardNumber);
    case 'amount':
      return validateAmount(values.amount);
    case 'currency':
      return undefined;
  }
}

/**
 * Validates the entire form and returns all field errors.
 */
export function validateAllFields(values: PaymentFormValues): PaymentFormErrors {
  const errors: PaymentFormErrors = {};
  const fields: Array<keyof PaymentFormValues> = [
    'cardholderName',
    'cardNumber',
    'expiry',
    'cvv',
    'amount',
  ];

  for (const field of fields) {
    const error = validateField(field, values);
    if (error) {
      errors[field] = error;
    }
  }

  return errors;
}

/**
 * Returns true only when every required field passes validation.
 */
export function isFormValid(values: PaymentFormValues): boolean {
  return Object.keys(validateAllFields(values)).length === 0;
}
