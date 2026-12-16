import type { CardType } from '../types/payment';
import {
  getCardBrandLabel,
  getCardLength,
  onlyDigits,
} from '../utils/cardUtils';

interface CardPreviewProps {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cardType: CardType;
}

/**
 * Live card preview showing card brand, formatted number, cardholder name, and expiry.
 */
export function CardPreview({
  cardholderName,
  cardNumber,
  expiry,
  cardType,
}: CardPreviewProps) {
  const digits = onlyDigits(cardNumber);
  const padded = digits.padEnd(getCardLength(cardType), '•');
  const displayNumber = padded.replace(/(.{4})(?=.)/g, '$1 ');

  return (
    <section
      className={`card-preview card-theme-${cardType}`}
      aria-label="Live card preview"
    >
      <div className="card-preview-top">
        <span className="card-chip" aria-hidden="true" />
        <span className="brand-badge">{getCardBrandLabel(cardType)}</span>
      </div>

      <p className="card-preview-number">{displayNumber}</p>

      <div className="card-preview-bottom">
        <div>
          <span className="card-meta-label">Cardholder</span>
          <p className="card-meta-value">
            {cardholderName.trim().toUpperCase() || 'CARDHOLDER NAME'}
          </p>
        </div>

        <div className="card-preview-expiry">
          <span className="card-meta-label">Expires</span>
          <p className="card-meta-value">{expiry.trim() || 'MM/YY'}</p>
        </div>
      </div>
    </section>
  );
}
