import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Run after astro build: every Product in the built site has the fields Google Search Console asks for.
test('every Product has a real image, and every offer has return and delivery terms', () => {
  let products = 0;
  for (const file of fs.globSync('dist/**/*.html')) {
    const html = fs.readFileSync(file, 'utf8');
    for (const [, json] of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
      for (const product of [JSON.parse(json)].flat().filter((x) => x['@type'] === 'Product')) {
        products++;
        assert.ok(product.image?.length, `${file}: image`);
        for (const src of [product.image].flat()) {
          assert.ok(src.startsWith('https://tadamevents.com/'), `${file}: absolute image URL`);
          assert.ok(fs.existsSync('dist' + new URL(src).pathname), `${file}: ${src} exists`);
        }
        for (const offer of [product.offers].flat()) {
          assert.ok(offer.price && offer.priceCurrency, `${file}: price`);
          assert.equal(offer.hasMerchantReturnPolicy?.merchantReturnDays, 14, `${file}: return policy matches /refunds`);
          assert.ok(offer.shippingDetails?.shippingRate && offer.shippingDetails.shippingDestination && offer.shippingDetails.deliveryTime, `${file}: shippingDetails`);
        }
      }
    }
  }
  assert.ok(products > 0);
  console.log(`${products} products checked`);
});
