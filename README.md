# React Payment Gateway UI

A clean, minimal Payment Gateway UI built with React, TypeScript, and Zustand (no third-party payment SDKs).

## Setup & Run

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Features

- **Real-time Form Validation**: Validates cardholder name, card number, expiry (`MM/YY`), CVV, and amount per field as you type or blur. Submit stays disabled until valid.
- **Card Auto-Formatting & Detection**: Formats card numbers every 4 digits, detects Visa / Mastercard / Amex badges, rejects past expiry dates, enforces 4-digit CVV for Amex (3 digits otherwise), and supports `INR` and `USD`.
- **Live Card Preview**: Shows card number, cardholder name, expiry date, and brand badge as you type.
- **Payment Lifecycle & Mock Gateway**: `src/services/mockGateway.ts` returns ~60% Success (2s), ~25% Failed with reason (2s), or ~15% slow response (8s). Frontend aborts at **6 seconds** via `AbortController`.
- **Idempotent Retries (Max 3)**: Generates a `crypto.randomUUID()` before attempt 1 and reuses it on retries so history never duplicates. Disables retry after 3 failed attempts.
- **Persistent Transaction History**: Saves transactions in `localStorage` (storing only last 4 card digits) and shows full details when you click any item.
- **Accessibility**: Visible `<label>` elements, `aria-describedby` error links, focus management on state transitions, and responsive layout (`375px` mobile and `1280px` desktop).

## Folder Structure

```text
src/
  components/   # CardInput, CardPreview, PaymentForm, StatusScreen, TransactionHistory
  hooks/        # usePaymentForm, usePaymentFlow
  services/     # mockGateway.ts, storage.ts
  store/        # usePaymentStore.ts (Zustand)
  types/        # payment.ts
  utils/        # cardUtils.ts, validation.ts, formatters.ts
```

## Why Zustand?

Zustand keeps global state (payment status, retry count, transaction history) in one small file without Redux boilerplate, while form input values stay in local `useState` inside `usePaymentForm`.

## Assumptions

- Card numbers validate digit count (15 for Amex, 16 otherwise) without strict Luhn checks so standard test cards like `4242 4242 4242 4242` work easily.
- Only last 4 digits and brand are persisted to `localStorage`; CVV and full card numbers are never stored.
