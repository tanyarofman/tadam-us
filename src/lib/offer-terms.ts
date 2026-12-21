import { PRICING } from "../config/pricing.ts";

/** The site's markets (CLAUDE.md), as ISO 3166-1 codes: US, Canada, UK, Ireland, Germany, Netherlands. */
const MARKETS = ["US", "CA", "GB", "IE", "DE", "NL"];

/**
 * Refund and delivery terms for schema.org Offers, matching /refunds and the delivery promise on the page.
 * The game is digital: it arrives by email, free, within PRICING.deliveryHours, and a refund is asked for by email.
 * Google accepts only ReturnByMail, ReturnInStore or ReturnAtKiosk for returnMethod and flags it as missing in
 * Search Console (Merchant listings, 2026-12-21), so ReturnByMail is the closest fit: the request goes by email.
 */
export const offerTerms = {
  hasMerchantReturnPolicy: {
    "@type": "MerchantReturnPolicy",
    applicableCountry: MARKETS,
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: PRICING.refundDays,
    returnMethod: "https://schema.org/ReturnByMail",
    returnFees: "https://schema.org/FreeReturn",
    refundType: "https://schema.org/FullRefund",
  },
  shippingDetails: {
    "@type": "OfferShippingDetails",
    shippingRate: { "@type": "MonetaryAmount", value: 0, currency: PRICING.currencyCode },
    shippingDestination: MARKETS.map((addressCountry) => ({ "@type": "DefinedRegion", addressCountry })),
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: Math.ceil(PRICING.deliveryHours / 24), unitCode: "DAY" },
      transitTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 0, unitCode: "DAY" },
    },
  },
};
