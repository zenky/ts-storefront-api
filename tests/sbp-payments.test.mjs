import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SbpPlatform, ZenkyStorefront } from '../dist/zenky-storefront-api.es.js';

const credentials = { id: 'order', token: 'order-token', api_token: 'customer-token' };

function sdkWith(respond) {
  const requests = [];
  const sdk = new ZenkyStorefront({}, async (url, options) => {
    requests.push({ url: String(url), options });
    return respond();
  });

  return { sdk, requests };
}

test('getSbpMembers requests the platform bank list with order authentication', async () => {
  const members = [{ id: 'bank', name: 'Bank', logo_url: 'https://logo', url: 'bank://pay', last_used: true }];
  const { sdk, requests } = sdkWith(() => new Response(JSON.stringify({ data: members })));

  assert.deepEqual(
    await sdk.orders.getSbpMembers('store', credentials, 'tx', { platform: SbpPlatform.Android }),
    members,
  );

  const url = new URL(requests[0].url);
  assert.match(url.pathname, /\/store\/store\/orders\/order\/payments\/tx\/sbp\/members$/);
  assert.equal(url.searchParams.get('token'), 'order-token');
  assert.equal(url.searchParams.get('platform'), 'android');
  assert.equal(requests[0].options.method, 'GET');
  assert.equal(new Headers(requests[0].options.headers).get('Authorization'), 'Bearer customer-token');
});

test('recordSbpMemberUsage posts the selected bank and handles 204', async () => {
  const { sdk, requests } = sdkWith(() => new Response(null, { status: 204 }));

  assert.equal(await sdk.orders.recordSbpMemberUsage('store', credentials, 'tx', { member_id: 'bank' }), true);
  assert.match(requests[0].url, /orders\/order\/payments\/tx\/sbp\/members\/usage\?token=order-token$/);
  assert.equal(requests[0].options.method, 'POST');
  assert.deepEqual(JSON.parse(requests[0].options.body), { member_id: 'bank' });
});

test('recordSbpMemberUsage rethrows API errors', async () => {
  const { sdk } = sdkWith(() => new Response(
    JSON.stringify({ error_code: 'acquiring.sbp.member_usage_conflict', message: 'Conflict' }),
    { status: 409, headers: { 'Content-Type': 'application/json' } },
  ));

  await assert.rejects(sdk.orders.recordSbpMemberUsage('store', credentials, 'tx', { member_id: 'bank' }));
});

test('order URLs encode order id, token and transaction id', async () => {
  const { sdk, requests } = sdkWith(() => new Response(JSON.stringify({ data: { redirect_url: null } })));

  await sdk.orders.getOnlinePaymentRedirect(
    'store',
    { id: '../customers/me?', token: 'a&b=c#d' },
    '../x',
  );

  const url = requests[0].url;
  assert.ok(url.includes('/orders/..%2Fcustomers%2Fme%3F/payments/..%2Fx/redirect?token=a%26b%3Dc%23d'), url);
});

test('valid UUIDs and tokens are not changed', async () => {
  const { sdk, requests } = sdkWith(() => new Response(JSON.stringify({ data: { redirect_url: null } })));
  const id = '8d3f2aeb-acc5-48d8-98c7-086314ec2a9e';
  const tx = '0b6f7c1e-2d3a-4f5b-9c8d-7e6f5a4b3c2d';

  await sdk.orders.getOnlinePaymentRedirect('store', { id, token: 'AbC123_-xyz' }, tx);

  assert.ok(requests[0].url.endsWith(`/orders/${id}/payments/${tx}/redirect?token=AbC123_-xyz`), requests[0].url);
});
