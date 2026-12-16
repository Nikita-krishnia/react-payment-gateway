import { useState } from 'react';
import type {
  CardType,
  Currency,
  PaymentFormErrors,
  PaymentFormValues,
  TouchedFields,
} from '../types/payment';
import {
  detectCardType,
  formatCardNumber,
  formatCvvInput,
  formatExpiryInput,
} from '../utils/cardUtils';
import { isFormValid, validateField } from '../utils/validation';

const INITIAL_VALUES: PaymentFormValues = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

/**
 * Manages local form state, auto-formatting, and per-field real-time/blur validation.
 */
export function usePaymentForm() {
  const [values, setValues] = useState<PaymentFormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<TouchedFields>({});

  const cardType: CardType = detectCardType(values.cardNumber);
  const formValid = isFormValid(values);

  // Only show errors for fields the user has interacted with (typed in or blurred)
  const visibleErrors: PaymentFormErrors = {};
  (Object.keys(values) as Array<keyof PaymentFormValues>).forEach((field) => {
    if (touched[field]) {
      const error = validateField(field, values);
      if (error) {
        visibleErrors[field] = error;
      }
    }
  });

  function updateField(field: keyof PaymentFormValues, rawValue: string) {
    setValues((prev) => {
      let nextValue = rawValue;

      if (field === 'cardNumber') {
        nextValue = formatCardNumber(rawValue);
      } else if (field === 'expiry') {
        nextValue = formatExpiryInput(rawValue);
      } else if (field === 'cvv') {
        nextValue = formatCvvInput(rawValue, detectCardType(prev.cardNumber));
      }

      const nextValues: PaymentFormValues = {
        ...prev,
        [field]: nextValue,
      };

      // If card brand changed (e.g. to Amex), trim CVV if needed
      if (field === 'cardNumber') {
        const nextCardType = detectCardType(nextValue);
        nextValues.cvv = formatCvvInput(prev.cvv, nextCardType);
      }

      return nextValues;
    });

    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }

  function handleCurrencyChange(currency: Currency) {
    setValues((prev) => ({ ...prev, currency }));
  }

  function handleBlur(field: keyof PaymentFormValues) {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }

  function resetForm() {
    setValues(INITIAL_VALUES);
    setTouched({});
  }

  return {
    values,
    cardType,
    errors: visibleErrors,
    isValid: formValid,
    updateField,
    handleCurrencyChange,
    handleBlur,
    resetForm,
  };
}
