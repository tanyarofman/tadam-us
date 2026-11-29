# 2026-11-29: Paddle setup for paid game updates

Setup for the paid extras from PR #101 ($19 per extra update, $9 per extra question slot).

## Decisions

- **Extras are charged under the product the customer bought** (Tanya): a Basic game's extras use the Tadam! Basic game
  product, a VIP game's use Tadam! VIP game. The code reads `PADDLE_GAME_PRODUCT_ID_BASIC` and
  `PADDLE_GAME_PRODUCT_ID_VIP` and picks by `game.package`; the single `PADDLE_GAME_PRODUCT_ID` from #101 is gone.
- **The live API key never expires** (Tanya). The sandbox key keeps Paddle's 90-day default.

## Done

- Paddle live webhook `https://tadamevents.com/api/paddle-webhook`: added `transaction.paid` next to
  `transaction.completed` (same destination and secret). The live handler already accepted both and skips paid orders.
- Checked: default payment link is `https://tadamevents.com/create/` (live) and `https://tadamevents.com/create`
  (sandbox); `tadamevents.com` is checkout-approved in both.
- API keys "Tadam game updates" (Transactions: Write) created by Tanya, live and sandbox.
- Netlify (Functions):
  - `PADDLE_API_KEY`: secret, live in Production, sandbox in Deploy Previews.
  - `PADDLE_GAME_PRODUCT_ID_BASIC`: live `pro_01m8by800afwep4hcd02fsmrj9`, sandbox `pro_01m8bgj9fv6exae3vk09mq5wwg`.
  - `PADDLE_GAME_PRODUCT_ID_VIP`: live `pro_01m8by8fq6706f4r1p38de2rjw`, sandbox `pro_01m8bgjtq9ant473hng71veqmh`.
  - `PADDLE_GAME_UPDATES_ENABLED`: `true` for Deploy Previews only; Production stays `false`.

## Open

- The sandbox webhook still points at `deploy-preview-64`. To test paid extras end to end on a new preview, point it
  at that preview's `/api/paddle-webhook`.
- Test the $19, $9 and combined charges on a preview (Basic and VIP games), then set `PADDLE_GAME_UPDATES_ENABLED`
  to `true` in Production.
