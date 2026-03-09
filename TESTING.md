# Manual Testing Guide: Add Card & Edit Card

## Prerequisites

1. **Sign in** – The deck page requires authentication. Sign in via the home page or header.
2. **Have at least one deck** – Create a deck from the dashboard if needed.

## Test Add Card

1. Go to **Dashboard** (`/dashboard`)
2. Click a deck to open it (e.g. `/decks/3`)
3. Click **"+ Add Card"**
4. In the modal:
   - Enter **Front** (e.g. "Olá")
   - Enter **Back** (e.g. "Hello")
5. Click **"Add Card"**
6. The new card should appear in the grid and the modal should close.

## Test Edit Card

1. On a deck page with cards, find a card
2. Click **"Edit"** on the card
3. In the modal, change the **Front** and/or **Back** text
4. Click **"Save"**
5. The card should update and the modal should close.

## Quick Verification

- **Empty deck**: The "No cards yet" state shows an Add Card button
- **Cards grid**: 3 cards per row on medium+ screens
- **Validation**: Submitting empty front or back shows an error
