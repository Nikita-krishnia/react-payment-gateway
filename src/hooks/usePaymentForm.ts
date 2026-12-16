import { useState } from 'react';
import type {
  Currency,
  PaymentFormErrors,
  PaymentFormValues,
  TouchedFields,
} from '../types/payment';
import {
  detectCardType,
  formatCardNumber,
  formatCvv,
  formatExpiry,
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
 * Holds form field values in local state and validates each field as the user types or blurs.
 */
export function usePaymentForm() {
  const [values, setValues] = useState<PaymentFormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<TouchedFields>({});

  const cardType = detectCardType(values.cardNumber);
  const isValid = isFormValid(values);

  const errors: PaymentFormErrors = {};
  (Object.keys(values) as Array<keyof PaymentFormValues>).forEach((field) => {
    if (touched[field]) {
      const error = validateField(field, values);
      if (error) errors[field] = error;
    }
  });

  function updateField(field: keyof PaymentFormValues, rawValue: string) {
    setValues((prev) => {
      let nextValue = rawValue;
      if (field === 'cardNumber') nextValue = formatCardNumber(rawValue);
      if (field === 'expiry') nextValue = formatExpiry(rawValue);
      if (field === 'cvv') {
        nextValue = formatCvv(rawValue, detectCardType(prev.cardNumber));
      }

      const next = { ...prev, [field]: nextValue };
      if (field === 'cardNumber') {
        next.cvv = formatCvv(prev.cvv, detectCardType(nextValue));
      }
      return next;
    });

    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }

  function setCurrency(currency: Currency) {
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
    errors,
    isValid,
    updateField,
    setCurrency,
    handleBlur,
    resetForm,
  };
}
