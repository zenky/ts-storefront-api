import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CustomerLoyaltyProgressBarType, ZenkyStorefront } from '../dist/zenky-storefront-api.es.js';

function sdkWith(body, init) {
  const requests = [];
  const sdk = new ZenkyStorefront({}, async (url, options) => {
    requests.push({ url: String(url), options });
    return init?.status === 204 ? new Response(null, init) : new Response(JSON.stringify(body), init);
  });

  return { sdk, requests };
}

test('getLoyaltyProgress returns campaign progress with customer authentication', async () => {
  const progress = {
    type: 'bonuses_campaign',
    progress_id: 'campaign',
    completed: false,
    label: 'Spend 3000 in 3 orders',
    description: null,
    progress: [
      { type: 'orders_count', required_value: 3, current_value: 1, percentage: 33, color: '#4C5FCA' },
      { type: 'orders_total', required_value: 300000, current_value: 450000, percentage: 100, color: '#CC46A0' },
    ],
  };
  const { sdk, requests } = sdkWith({ data: progress });

  assert.deepEqual(await sdk.customer.getLoyaltyProgress('store', 'customer-token'), progress);
  assert.match(requests[0].url, /\/store\/store\/me\/loyalty\/progress$/);
  assert.equal(requests[0].options.method, 'GET');
  assert.equal(new Headers(requests[0].options.headers).get('Authorization'), 'Bearer customer-token');
});

test('CustomerLoyaltyProgressBarType matches API values', () => {
  assert.equal(CustomerLoyaltyProgressBarType.OrdersCount, 'orders_count');
  assert.equal(CustomerLoyaltyProgressBarType.OrdersTotal, 'orders_total');
});

test('getLoyaltyProgress returns null when there is no active campaign', async () => {
  const { sdk } = sdkWith({ data: null });

  assert.equal(await sdk.customer.getLoyaltyProgress('store', 'customer-token'), null);
});

test('getLoyaltyProgress rejects invalid responses', async () => {
  for (const body of [{}, null, 'oops']) {
    const { sdk } = sdkWith(body);

    await assert.rejects(sdk.customer.getLoyaltyProgress('store', 'customer-token'), /Invalid response/);
  }

  const { sdk } = sdkWith(null, { status: 204 });

  await assert.rejects(sdk.customer.getLoyaltyProgress('store', 'customer-token'), /Invalid response/);
});
