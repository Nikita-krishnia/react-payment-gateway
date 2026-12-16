import type { FormEvent, RefObject } from 'react';
import type {
  CardType,
  Currency,
  PaymentFormErrors,
  PaymentFormValues,
} from '../types/payment';
import { getCardBrandLabel, getExpectedCvvLength } from '../utils/cardUtils';
import { formatCurrency } from '../utils/formatters';
import { CardInput } from './CardInput';

interface PaymentFormProps {
  values: PaymentFormValues;
  cardType: CardType;
  errors: PaymentFormErrors;
  isValid: boolean;
  isProcessing: boolean;
  firstInputRef: RefObject<HTMLInputElement | null>;
  onFieldChange: (field: keyof PaymentFormValues, value: string) => void;
  onCurrencyChange: (currency: Currency) => void;
  onFieldBlur: (field: keyof PaymentFormValues) => void;
  onSubmit: () => void;
}

/**
 * Payment details form with real-time per-field validation,
 * auto-formatted card inputs, and currency selection.
 */
export function PaymentForm({
  values,
  cardType,
  errors,
  isValid,
  isProcessing,
  firstInputRef,
  onFieldChange,
  onCurrencyChange,
  onFieldBlur,
  onSubmit,
}: PaymentFormProps) {
  const cvvLength = getExpectedCvvLength(cardType);
  const parsedAmount = Number(values.amount);
  const hasDisplayAmount =
    values.amount.trim() !== '' &&
    Number.isFinite(parsedAmount) &&
    parsedAmount > 0;

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValid || isProcessing) {
      return;
    }
    onSubmit();
  }

  return (
    <form className="payment-form" onSubmit={handleFormSubmit} noValidate>
      <CardInput
        id="cardholderName"
        label="Cardholder Name"
        value={values.cardholderName}
        onChange={(value) => onFieldChange('cardholderName', value)}
        onBlur={() => onFieldBlur('cardholderName')}
        error={errors.cardholderName}
        placeholder="e.g. Aarav Sharma"
        autoComplete="cc-name"
        disabled={isProcessing}
        inputRef={firstInputRef}
      />

      <CardInput
        id="cardNumber"
        label="Card Number"
        value={values.cardNumber}
        onChange={(value) => onFieldChange('cardNumber', value)}
        onBlur={() => onFieldBlur('cardNumber')}
        error={errors.cardNumber}
        placeholder="4242 4242 4242 4242"
        inputMode="numeric"
        autoComplete="cc-number"
        disabled={isProcessing}
        badge={
          <span className={`card-type-pill brand-${cardType}`}>
            {getCardBrandLabel(cardType)}
          </span>
        }
      />

      <div className="form-row-split">
        <CardInput
          id="expiry"
          label="Expiry Date (MM/YY)"
          value={values.expiry}
          onChange={(value) => onFieldChange('expiry', value)}
          onBlur={() => onFieldBlur('expiry')}
          error={errors.expiry}
          placeholder="MM/YY"
          inputMode="numeric"
          autoComplete="cc-exp"
          maxLength={5}
          disabled={isProcessing}
        />

        <CardInput
          id="cvv"
          label="CVV"
          value={values.cvv}
          onChange={(value) => onFieldChange('cvv', value)}
          onBlur={() => onFieldBlur('cvv')}
          error={errors.cvv}
          placeholder={cvvLength === 4 ? '1234' : '123'}
          type="password"
          inputMode="numeric"
          autoComplete="cc-csc"
          maxLength={cvvLength}
          disabled={isProcessing}
        />
      </div>

      <div className="form-row-amount">
        <div className="form-field currency-field">
          <label className="field-label" htmlFor="currency">
            Currency
          </label>
          <select
            id="currency"
            name="currency"
            value={values.currency}
            disabled={isProcessing}
            onChange={(event) =>
              onCurrencyChange(event.target.value as Currency)
            }
            className="select-input"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
          </select>
        </div>

        <div className="amount-field">
          <CardInput
            id="amount"
            label="Amount"
            value={values.amount}
            onChange={(value) => onFieldChange('amount', value)}
            onBlur={() => onFieldBlur('amount')}
            error={errors.amount}
            placeholder="0.00"
            inputMode="decimal"
            disabled={isProcessing}
          />
        </div>
      </div>

      <button
        type="submit"
        className="btn-primary submit-btn"
        disabled={!isValid || isProcessing}
      >
        {hasDisplayAmount
          ? `Pay ${formatCurrency(parsedAmount, values.currency)}`
          : 'Pay Now'}
      </button>
    </form>
  );
}
