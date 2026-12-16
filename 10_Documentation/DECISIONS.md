# Decisions

## 16 December 2026
| Decision | Why |
| --- | --- |
| Storefront preview before payments | Design and catalogue can move while accounts are being verified |
| Cloudflare Worker backend, not WooCommerce or Shopify | Thirteen designs need very little server code, with no WordPress to maintain and no subscription. The blueprint suggested leaving custom until later, so keep it small and revisit if order handling grows |
| PayPal hosted checkout as first choice | Stripe doesn't offer direct accounts in Kenya. PayPal Business is reported as available. **Not yet verified with a real account** |
| Orders go to Gelato as drafts | Keeps the blueprint's manual approval. Gelato's documentation describes a draft status. The API request still needs testing |
| Artwork supplied by the owner | Placeholders are marked until it arrives |
| Look blends the blueprint with the logo mockups | Ivory and sage base, small terracotta touches |
| Framed prints shown first | Wall art is the flagship |
| Design preview on GitHub Pages | Free and updates on every push. It can only serve static files, so the real shop still goes to Cloudflare |
| American spelling on the site | The customers are in the US |

## Sources checked
- Stripe and Kenya: https://paystack.com/stripe/kenya
- PayPal Business in Kenya: https://www.worldfirst.com/af/blog/business-banking-insights/paypal-business-nigeria-morocco-kenya/
- Gelato order status: https://developers.gelato.com/docs/orders/order_details/
- Gelato webhooks: https://developers.gelato.com/docs/webhooks
- Gelato US production: https://www.gelato.com/en-US/print-in/usa
