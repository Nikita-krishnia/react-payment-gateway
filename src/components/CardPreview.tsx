import type { CardType, Currency } from '../types/payment';
import {
  getCardBrandLabel,
  getExpectedCardLength,
  stripNonDigits,
} from '../utils/cardUtils';
import { formatCurrency } from '../utils/formatters';

interface CardPreviewProps {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cardType: CardType;
  amount: string;
  currency: Currency;
}

/**
 * Pads remaining card digits with bullets and groups every 4 characters.
 */
function buildPreviewCardNumber(rawCardNumber: string, cardType: CardType): string {
  const digits = stripNonDigits(rawCardNumber);
  const totalDigits = getExpectedCardLength(cardType);
  const padded = digits.padEnd(totalDigits, '•');
  return padded.replace(/(.{4})(?=.)/g, '$1 ');
}

/**
 * Live credit/debit card preview that mirrors the payment form inputs.
 */
export function CardPreview({
  cardholderName,
  cardNumber,
  expiry,
  cardType,
  amount,
  currency,
}: CardPreviewProps) {
  const displayNumber = buildPreviewCardNumber(cardNumber, cardType);
  const displayName = cardholderName.trim()
    ? cardholderName.trim().toUpperCase()
    : 'CARDHOLDER NAME';
  const displayExpiry = expiry.trim() || 'MM/YY';

  const parsedAmount = Number(amount);
  const displayAmount =
    amount.trim() && Number.isFinite(parsedAmount) && parsedAmount > 0
      ? formatCurrency(parsedAmount, currency)
      : null;

  return (
    <section
      className={`card-preview card-theme-${cardType}`}
      aria-label="Live card preview"
    >
      <div className="card-preview-top">
        <div className="card-chip" aria-hidden="true" />
        <span className={`brand-badge brand-${cardType}`}>
          {getCardBrandLabel(cardType)}
        </span>
      </div>

      <div className="card-preview-number" aria-label="Card number preview">
        {displayNumber}
      </div>

      <div className="card-preview-bottom">
        <div className="card-preview-meta">
          <span className="card-meta-label">Cardholder</span>
          <span className="card-meta-value card-holder-preview">
            {displayName}
          </span>
        </div>

        <div className="card-preview-meta card-preview-expiry">
          <span className="card-meta-label">Expires</span>
          <span className="card-meta-value">{displayExpiry}</span>
        </div>
      </div>

      {displayAmount && (
        <div className="card-preview-amount">
          <span>Paying</span>
          <strong>{displayAmount}</strong>
        </div>
      )}
    </section>
  );
}
