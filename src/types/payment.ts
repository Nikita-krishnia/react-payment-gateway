/**
 * Supported card brands detected from the card number prefix.
 */
export type CardType = 'visa' | 'mastercard' | 'amex' | 'unknown';

/**
 * Supported payment currencies.
 */
export type Currency = 'INR' | 'USD';

/**
 * Full lifecycle states for a payment attempt.
 */
export type PaymentStatus =
  | 'idle'
  | 'processing'
  | 'success'
  | 'failed'
  | 'timeout';

/**
 * Raw form field values held in local component/form state.
 */
export interface PaymentFormValues {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

/**
 * Field-level validation error messages. Undefined means no error.
 */
export type PaymentFormErrors = Partial<Record<keyof PaymentFormValues, string>>;

/**
 * Tracks whether the user has interacted with each field
 * so errors appear per field as they type or blur (not all at once).
 */
export type TouchedFields = Partial<Record<keyof PaymentFormValues, boolean>>;

/**
 * Payload sent to the mock payment gateway.
 * Always includes the idempotency transactionId.
 */
export interface PaymentPayload {
  transactionId: string;
  cardholderName: string;
  /** Last 4 digits only — avoids storing or transmitting full PAN unnecessarily in logs/history */
  cardNumber: string;
  cardType: CardType;
  expiry: string;
  cvv: string;
  amount: number;
  currency: Currency;
  attempt: number;
}

/**
 * Structured API response returned by the mock gateway.
 */
export type GatewayResponse =
  | {
      ok: true;
      transactionId: string;
      message: string;
    }
  | {
      ok: false;
      transactionId: string;
      reason: string;
    };

/**
 * Stored transaction record displayed in Transaction History.
 */
export interface Transaction {
  id: string;
  cardholderName: string;
  cardLast4: string;
  cardType: CardType;
  amount: number;
  currency: Currency;
  status: Exclude<PaymentStatus, 'idle'>;
  attempts: number;
  failureReason?: string;
  timestamp: string;
}

