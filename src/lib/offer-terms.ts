import { PRICING } from "../config/pricing.ts";

/** The site's markets (CLAUDE.md), as ISO 3166-1 codes: US, Canada, UK, Ireland, Germany, Netherlands. */
const MARKETS = ["US", "CA", "GB", "IE", "DE", "NL"];

/**
 * Refund and delivery terms for schema.org Offers, matching /refunds and the delivery promise on the page.
 * The game is digital: it arrives by email, free, within PRICING.deliveryHours. There is nothing to send back,
 * so returnMethod (by mail, in store, kiosk) is left out on purpose.
 */
export const offerTerms = {
  hasMerchantReturnPolicy: {
    "@type": "MerchantReturnPolicy",
    applicableCountry: MARKETS,
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: PRICING.refundDays,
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
