# SecurePay — React.js Payment Gateway UI

A modular, accessible React + TypeScript Payment Gateway UI built without third-party payment SDKs. It simulates real-world payment flows including real-time field validation, live card previews, a probabilistic mock gateway with `AbortController` timeouts, idempotent retries, and persistent transaction history.

## Setup & Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Build for production
npm run build
```

## Features Implemented

- **Real-Time Payment Form Validation**: Validates cardholder name, card number, expiry (`MM/YY`), CVV, and amount per field as the user types or blurs. The submit button stays disabled until every field is valid.
- **Card Auto-Formatting & Detection**: Formats card numbers every 4 digits (`4242 4242 4242 4242`), detects **Visa**, **Mastercard**, and **Amex** from leading digits, enforces 4-digit CVV for Amex (3 digits otherwise), rejects past expiry dates, and supports `INR` and `USD`.
- **Live Card Preview**: Updates card number, cardholder name, expiry date, brand badge, and amount in real time.
- **Full Payment Lifecycle**: Handles `Idle`, `Processing` (~2s), `Success`, `Failed`, and `Timeout` states with distinct result screens and focus management across transitions.
- **Mock Gateway & 6s Timeout**: `src/services/mockGateway.ts` simulates ~60% success (2s), ~25% failure with a reason string (2s), and ~15% delayed response (8s). The frontend cancels slow requests after **6 seconds** using `AbortController` and handles API failures separately from network/timeout errors.
- **Idempotent Retries (Max 3 Attempts)**: Generates a UUID via `crypto.randomUUID()` before attempt 1 and reuses it on retries so `TransactionHistory` updates the existing entry rather than duplicating records. Disables retries after 3 failed attempts.
- **Persistent Transaction History**: Stores transactions in `localStorage` (with only last 4 card digits, never CVV or full PAN) and opens a detail modal when any past transaction is clicked.
- **Accessibility & Responsiveness**: Works on mobile (`375px`) and desktop (`1280px`), uses visible `<label>` elements, links errors with `aria-describedby`, and manages keyboard focus on state changes and modal interactions.

## Folder Structure

```text
src/
  components/   # UI components (CardInput, CardPreview, PaymentForm, StatusScreen, TransactionHistory, TransactionDetailModal)
  hooks/        # Custom hooks (usePaymentForm, usePaymentFlow)
  services/     # Mock gateway (mockGateway.ts) and localStorage wrapper (storage.ts)
  store/        # Global Zustand store (usePaymentStore.ts)
  types/        # TypeScript interfaces and union types (payment.ts)
  utils/        # Pure helpers for card formatting, validation, and currency/date formatting
```

## Why Zustand?

Zustand was chosen over Redux Toolkit because the global state is focused on a single cohesive domain (payment lifecycle status, active transaction metadata, retry count, and persisted transaction history). Zustand provides a minimal, readable store without action-type boilerplate or wrapper `<Provider>` components, while keeping form input state cleanly isolated in local `useState` via `usePaymentForm`.

## Assumptions Made

- **Card Validation**: Card numbers validate numeric format and expected digit length (15 digits for Amex, 16 digits for Visa/Mastercard/other) rather than strict Luhn checksums so standard test numbers like `4242 4242 4242 4242` or arbitrary 16-digit test inputs work smoothly.
- **Security Hygiene**: Only the last 4 card digits and brand are stored in `localStorage` transaction history; CVV and full card numbers are never persisted.
- **Interrupted Sessions**: If the browser is refreshed while a transaction is still marked `processing` in `localStorage`, it is safely marked `failed` on reload.
