# Zenky Storefront API SDK (TypeScript)

Framework-agnostic SDK for integrating Zenky Storefront API into web apps (React, Vue, and others).

## Installation

```bash
# npm
npm install @zenky/storefront-api

# pnpm
pnpm add @zenky/storefront-api

# yarn
yarn add @zenky/storefront-api
```

## Quick Start

```ts
import { ZenkyStorefront } from '@zenky/storefront-api';

const bearerToken = 'eyJraWQiOiJrMSIsImFsZyI6IkhTMjU2In0.eyJzdWIiOiJjdXN0b21lciJ9.VGhpcy1pcy1hLXJhbmRvbS1iZWFyZXItdG9rZW4';
const storeId = '7b7f3f8c-2d8d-4f58-9f58-4d8b8a1d6c11';

const zenky = new ZenkyStorefront({
  token: bearerToken, // raw token value (without "Bearer ")
});

const products = await zenky.products.getProducts(storeId);
console.log(products.items);
```

## ZenkyStorefront

`ZenkyStorefront` is the main entry point. It creates an API client and exposes all resources as properties.

```ts
new ZenkyStorefront(config?: ClientConfig, fetcher?: any)
```

### ClientConfig

```ts
interface ClientConfig {
  baseUrl?: string;       // default: https://storefront.zenky.io/v1
  baseAuthUrl?: string;   // default: https://auth.zenky.io/
  token?: string;         // Bearer token (without "Bearer " prefix)
  client?: string;        // sent as X-Zenky-Client, default: web
  timezone?: string;      // sent as X-Timezone, default: UTC
  fetchOptions?: any;     // merged into fetch options
}
```

### Set or clear Bearer token

```ts
const bearerToken = 'eyJraWQiOiJrMSIsImFsZyI6IkhTMjU2In0.eyJzdWIiOiJjdXN0b21lciJ9.VGhpcy1pcy1hLXJhbmRvbS1iZWFyZXItdG9rZW4';
zenky.setApiToken(bearerToken);
zenky.setApiToken(null);
```

### Use custom fetch

```ts
const zenky = new ZenkyStorefront({}, fetch);
```

## Resources

After instantiation, use:

```ts
zenky.store
zenky.auth
zenky.customer
zenky.catalog
zenky.categories
zenky.products
zenky.addresses
zenky.orders
zenky.collections
zenky.offers
zenky.articles
zenky.feedback
zenky.loyalty
zenky.creatives
zenky.events
```

Use these exact property names (for example, `zenky.store`, not `zenky.stores`).

## Shared Request and Response Types

```ts
interface InclusionRequest {
  with?: string;
}

interface PaginationRequest {
  count?: number;
  page?: number;
}

interface SearchRequest {
  search?: string;
}

interface OrderingRequest {
  order_by?: string;
}

interface ListRequest extends PaginationRequest, InclusionRequest, SearchRequest, OrderingRequest {}

interface PaginatedResponse<T> {
  items: T[];
  pagination: Pagination;
}
```

## Authentication and Tokens

- Global auth: set `config.token` once in `ZenkyStorefront`.
- Per-request auth: methods that include `apiToken?: string` can override the global token.
- API token fields (`config.token`, `apiToken`, `api_token`) are Bearer tokens; pass the raw token string (SDK adds `Authorization: Bearer ...`).
- `OrderCredentials.token` is an order access token used in request URL query, not an Authorization header.

### Order Credentials

```ts
type OrderCredentials =
  | string
  | {
      id: string;
      token: string;
      api_token?: string;
    };
```

Examples:

```ts
const orderId = 'f6d9f5a1-2b44-4f9c-95ae-5ec5f6dcd552';
const orderToken = 'K5f2kAGQbJqv3nP6wT9xY1zLmR8cD4uH';
const bearerToken = 'eyJraWQiOiJrMSIsImFsZyI6IkhTMjU2In0.eyJzdWIiOiJjdXN0b21lciJ9.VGhpcy1pcy1hLXJhbmRvbS1iZWFyZXItdG9rZW4';

await zenky.orders.getOrder('7b7f3f8c-2d8d-4f58-9f58-4d8b8a1d6c11', {
  id: orderId,
  token: orderToken,
});

await zenky.orders.getOrder('7b7f3f8c-2d8d-4f58-9f58-4d8b8a1d6c11', {
  id: orderId,
  token: orderToken,
  api_token: bearerToken,
});
```

## Error Handling

The SDK throws `ZenkyError` for non-2xx responses.

```ts
import { ZenkyError } from '@zenky/storefront-api';

try {
  await zenky.products.getProducts('7b7f3f8c-2d8d-4f58-9f58-4d8b8a1d6c11');
} catch (error) {
  const err = error as ZenkyError;
  console.error(err.message);
  console.error(err.err); // ApiError | null
  console.error(err.status); // HTTP status code, e.g. 401 (null for errors built manually)
}
```

`err.err` can be `null` — for example, a `401 Unauthenticated.` response has no `error` object — so use `err.status` to check the HTTP status.

## API Reference

### Stores

#### `getStore`

```ts
zenky.store.getStore(storeId: string): Promise<Store>
```

Returns full store data for a specific store ID.

#### `getStoreByBundleId`

```ts
zenky.store.getStoreByBundleId(bundleId: string): Promise<Store>
```

Returns store data for a mobile app bundle identifier.

#### `getMultiBrand`

```ts
zenky.store.getMultiBrand(storeId: string): Promise<MultiBrand>
```

Returns the multi-brand that the store belongs to: SEO of the multi-brand home page (`seo: Seo | null`), favicon URL (`favicon_url`) and the full list of its stores (`MultiBrandStore[]`: `id`, `primary`, `slug`, `name`, `description`, `images`, `links`, `phones`, `website`, `mobile_app`). `images` holds plain URLs, each `string | null`: `logo`, `logo_dark` (for dark backgrounds), `horizontal_card`, `vertical_card`. Works with the ID of any store in the multi-brand. Throws a `404` error with the `multi_brands.not_found` code if the store is not part of a multi-brand — use the regular (single-store) mode in that case.

#### `getMultiBrandByBundleId`

```ts
zenky.store.getMultiBrandByBundleId(bundleId: string): Promise<MultiBrand>
```

Same as `getMultiBrand`, but resolves the store by a mobile app bundle identifier.

### Legal

The store settings expose the list of available legal documents via
`store.settings.legal.documents.available` (values of `AvailableLegalDocumentType`).
The `loyalty_rules` document is not listed there — it is available whenever
`store.settings.loyalty.enabled` is `true`.

`store.settings.legal.acceptance_placement` lists where the storefront should show
legal documents acceptance checkboxes (values of `LegalAcceptancePlacement`, no duplicates,
may be empty): `authentication` (sign up and sign in), `contacts` (contact details for
guest checkout) and `checkout` (order checkout). The backend default is
`['authentication', 'contacts']`.

#### `getLegalProfile`

```ts
zenky.store.getLegalProfile(storeId: string): Promise<LegalProfile>
```

Returns the store's legal profile (organization name, legal and postal addresses, and additional fields).

#### `getPrivacyPolicy`

```ts
zenky.store.getPrivacyPolicy(storeId: string): Promise<LegalDocument>
```

Returns the store's privacy policy document (`privacy_policy`).

#### `getPersonalDataPolicy`

```ts
zenky.store.getPersonalDataPolicy(storeId: string): Promise<LegalDocument>
```

Returns the store's personal data processing policy document (`personal_data`).

#### `getEula`

```ts
zenky.store.getEula(storeId: string): Promise<LegalDocument>
```

Returns the store's end-user license agreement (`eula`).

#### `getTerms`

```ts
zenky.store.getTerms(storeId: string): Promise<LegalDocument>
```

Returns the store's public offer (`terms`).

#### `getPersonalDataAgreement`

```ts
zenky.store.getPersonalDataAgreement(storeId: string): Promise<LegalDocument>
```

Returns the store's personal data processing agreement (`personal_data_agreement`).

#### `getLoyaltyRules`

```ts
zenky.store.getLoyaltyRules(storeId: string): Promise<LegalDocument>
```

Returns the store's loyalty program rules document (`loyalty_rules`). Available only when the loyalty program is enabled.

### Authentication

#### `ConfirmationMethod`

How a phone confirmation code is delivered. Returned in `AuthConfirmationStatus.method` and `OrderCheckoutResult.confirmation.method`; requested via the optional `method` in `RegistrationRequest`, `ResendAuthConfirmationRequest`, `DispatchPasswordResetRequest` and `ResendOrderConfirmationCodeRequest`.

```ts
enum ConfirmationMethod {
  Sms = 'sms',
  Call = 'call',
  Telegram = 'telegram',
  WhatsApp = 'whatsapp',
}
```

`Call` is response-only: it reports that the code is the last four digits of the number an incoming call arrives from. It cannot be requested, so request fields use the narrowed alias instead:

```ts
type RequestedConfirmationMethod = Exclude<ConfirmationMethod, ConfirmationMethod.Call>;
// 'sms' | 'telegram' | 'whatsapp'
```

Which channels a store accepts is exposed by `store.settings.authentication` — `sms`, `telegram` and `whatsapp` each carry an `enabled` flag (`vk` and `yandex` in the same object are social login, not confirmation channels). Show a channel picker when two or more are enabled; with a single enabled channel, send it without asking. Requesting a channel the store does not support fails with `ZenkyError`, `err.http_code === 503` and `err.error_code === 'auth.otp_request.failed'`.

Omit `method` to let the backend pick the store default. Read the `method` returned in the response to tell the customer where the code actually went — that is the only way to know the default the store picked.

#### `checkPhone`

```ts
zenky.auth.checkPhone(storeId: string, request: CheckPhoneRequest): Promise<PhoneCheckResult>
```

Checks whether a phone number is already registered and confirmed.

#### `register`

```ts
zenky.auth.register(storeId: string, request: RegistrationRequest): Promise<AuthConfirmationStatus>
```

Starts customer registration. Pass the optional `method` (see `ConfirmationMethod`) to choose how the confirmation code is delivered.

#### `confirmRegistration`

```ts
zenky.auth.confirmRegistration(storeId: string, request: ConfirmRegistrationRequest): Promise<AuthResult>
```

Finishes registration with a verification code and returns a Bearer token. Takes no `method` — the code is verified regardless of how it was delivered.

#### `resendRegistrationConfirmation`

```ts
zenky.auth.resendRegistrationConfirmation(
  storeId: string,
  request: ResendAuthConfirmationRequest,
): Promise<AuthConfirmationStatus>
```

Resends the registration confirmation code. Accepts the optional `method`, so a customer can retry over a different channel than the original request.

#### `login`

```ts
zenky.auth.login(storeId: string, request: LoginRequest): Promise<AuthResult>
```

Signs in a customer and returns a Bearer token.

#### `dispatchPasswordReset`

```ts
zenky.auth.dispatchPasswordReset(
  storeId: string,
  request: DispatchPasswordResetRequest,
): Promise<AuthConfirmationStatus>
```

Sends a password reset confirmation code. Accepts the optional `method`; call it again with a different `method` to re-send the code over another channel.

#### `resetPassword`

```ts
zenky.auth.resetPassword(storeId: string, request: ResetPasswordRequest): Promise<AuthResult>
```

Resets password with a confirmation code and returns a Bearer token.

#### `vkInit`

```ts
zenky.auth.vkInit(storeId: string, request: VkAuthInitRequest): Promise<VkAuthInitResult>
```

Starts VK login. Returns `{ store_id, auth_url }`; redirect the customer to `auth_url` as-is.
The `store_id` is sent in the request body (not in the URL path). Optional `token_type` defaults to `'storefront'`; `scopes` (comma-separated) applies only to `token_type: 'legacy'`.
For WebView, set `redirect_url` to `https://storefront.zenky.io/v1/auth/vk/blank` and track navigation to that URL.
Enabled for the store when `store.settings.authentication.vk.enabled` is `true`.

#### `vkExchange`

```ts
zenky.auth.vkExchange(request: VkAuthExchangeRequest): Promise<VkAuthExchangeResult>
```

Exchanges the `state` and `code` returned by VK for a customer Bearer token. The pair is single-use and expires after 15 minutes. `storeId` is not required — the `state`/`code` pair is self-sufficient.

#### `yandexInit`

```ts
zenky.auth.yandexInit(storeId: string, request: YandexAuthInitRequest): Promise<YandexAuthInitResult>
```

Starts Yandex ID login. Returns `{ store_id, auth_url }`; redirect the customer to `auth_url` as-is.
The `store_id` is sent in the request body (not in the URL path). Optional `token_type` defaults to `'storefront'`; `scopes` (comma-separated) applies only to `token_type: 'legacy'`.
For WebView, set `redirect_url` to `https://storefront.zenky.io/v1/auth/yandex/blank` and track navigation to that URL.
Enabled for the store when `store.settings.authentication.yandex.enabled` is `true`.

#### `yandexExchange`

```ts
zenky.auth.yandexExchange(request: YandexAuthExchangeRequest): Promise<YandexAuthExchangeResult>
```

Exchanges the `state` and `code` returned by Yandex for a customer Bearer token. The pair is single-use and expires after 15 minutes. `storeId` is not required — the `state`/`code` pair is self-sufficient.
Fails with `ZenkyError`, `err.http_code === 503` and `err.error_code === 'auth.external.phone_missing'` when the Yandex account has no phone number bound — show the customer an error and suggest choosing a different account.

#### `useAuthenticationModal`

```ts
zenky.auth.useAuthenticationModal(
  storeId: string,
  iframeContainer: string | HTMLElement,
  callback: (token: string, phone: PhoneRequest, storeId: string) => void,
  postmateParams: any = {},
): AuthenticationModalProvider
```

Creates an embeddable auth modal provider for browser apps.
Because it uses DOM APIs, call it only in a browser runtime.

`AuthenticationModalProvider`:

```ts
{
  initAuthenticationModal: () => Promise<boolean>;
  destroyAuthenticationModal: () => void;
}
```

### Customers

All methods below support `apiToken?: string` where shown. Use this parameter to send a specific Bearer token for that request.

### Customer Profile

#### `getProfile`

```ts
zenky.customer.getProfile(storeId: string, request?: InclusionRequest, apiToken?: string): Promise<Customer>
```

Returns the authenticated customer profile.

#### `updateProfile`

```ts
zenky.customer.updateProfile(
  storeId: string,
  request: UpdateCustomerProfileRequest,
  apiToken?: string,
): Promise<Customer>
```

Updates profile fields such as name, birth date, or password.

#### `removeProfile`

```ts
zenky.customer.removeProfile(
  storeId: string,
  request: RemoveCustomerProfileRequest,
  apiToken?: string,
): Promise<boolean>
```

Deletes the current customer profile.

### Customer Settings

#### `getSettings`

```ts
zenky.customer.getSettings(storeId: string, apiToken?: string): Promise<CustomerSettings>
```

Returns customer device/app settings.

#### `updateSettings`

```ts
zenky.customer.updateSettings(
  storeId: string,
  request: UpdateCustomerSettingsRequest,
  apiToken?: string,
): Promise<CustomerSettings>
```

Updates customer device/app settings.

### Customer Addresses

#### `getAddresses`

```ts
zenky.customer.getAddresses(
  storeId: string,
  request?: ListRequest,
  apiToken?: string,
): Promise<PaginatedResponse<DeliveryAddress>>
```

Returns saved customer delivery addresses (paginated).

#### `createAddress`

```ts
zenky.customer.createAddress(
  storeId: string,
  request: DeliveryAddressRequest,
  apiToken?: string,
): Promise<DeliveryAddress>
```

Creates a saved delivery address.

#### `updateAddress`

```ts
zenky.customer.updateAddress(
  storeId: string,
  addressId: string,
  request: DeliveryAddressRequest,
  apiToken?: string,
): Promise<DeliveryAddress>
```

Updates a saved delivery address.

#### `deleteAddress`

```ts
zenky.customer.deleteAddress(storeId: string, addressId: string, apiToken?: string): Promise<boolean>
```

Deletes a saved delivery address.

### Customer Payment Methods

#### `getPaymentMethods`

```ts
zenky.customer.getPaymentMethods(
  storeId: string,
  request?: PaginationRequest,
  apiToken?: string,
): Promise<PaginatedResponse<CustomerPaymentMethod>>
```

Returns saved customer payment methods.

#### `deletePaymentMethod`

```ts
zenky.customer.deletePaymentMethod(storeId: string, paymentMethodId: string, apiToken?: string): Promise<boolean>
```

Deletes a saved payment method.

### Customer Loyalty

#### `getBonusesTransactions`

```ts
zenky.customer.getBonusesTransactions(
  storeId: string,
  request?: ListCustomerBonusesTransactionsRequest,
  apiToken?: string,
): Promise<PaginatedResponse<BonusesTransaction>>
```

Returns customer loyalty bonus transactions.

#### `getBonusesBalance`

```ts
zenky.customer.getBonusesBalance(storeId: string, apiToken?: string): Promise<ResolverBonusesBalance>
```

Returns the current loyalty bonus balance.

#### `getLoyaltyProgress`

```ts
zenky.customer.getLoyaltyProgress(storeId: string, apiToken?: string): Promise<CustomerLoyaltyProgress | null>
```

Returns the customer's progress in the active bonus campaign (`CustomerLoyaltyProgress` with `CustomerLoyaltyProgressBar[]`), or `null` when there is no active campaign. For `orders_total` bars `required_value` and `current_value` are in kopecks.

### Customer Push Campaigns

#### `getPushCampaigns`

```ts
zenky.customer.getPushCampaigns(
  storeId: string,
  request?: PaginationRequest,
  apiToken?: string,
): Promise<PaginatedResponse<PushCampaign>>
```

Returns push campaign messages delivered to the authenticated customer (paginated).

#### `getPushCampaignsCounters`

```ts
zenky.customer.getPushCampaignsCounters(
  storeId: string,
  apiToken?: string,
): Promise<PushCampaignsCounters>
```

Returns total and unread push campaign message counters.

#### `trackPushCampaigns`

```ts
zenky.customer.trackPushCampaigns(
  storeId: string,
  request?: TrackPushCampaignsRequest,
  apiToken?: string,
): Promise<boolean>
```

Marks push campaign messages as read. Pass `campaign_id` to mark a specific message;
omit `request` (or pass it without `campaign_id`) to mark all messages as read.

### Customer Session

#### `revokeToken`

```ts
zenky.customer.revokeToken(storeId: string, apiToken?: string): Promise<boolean>
```

Revokes the current customer token (logs out).

#### `exchangeToken`

```ts
zenky.customer.exchangeToken(storeId: string, request: ExchangeTokenRequest, apiToken?: string): Promise<TokenExchangeResult>
```

Exchanges the customer token of `storeId` for a token in another store of the same multi-brand (`request.target_store_id`). If the customer is not registered in the target store yet, they are registered automatically. Pass the source store token as `apiToken`. Returns `{ token }` for the target store; throws `403` if the target store belongs to another multi-brand.

### Catalog

#### `getRemoteCatalog`

```ts
zenky.catalog.getRemoteCatalog(storeId: string, request?: ShowCatalogRequest): Promise<RemoteCatalog>
```

Returns remote catalog metadata (including URL and hash). `catalog_id` is `null` for
automatic catalogs and filled for manual ones bound to a website.

#### `getCatalogFromRemoteUrl`

```ts
zenky.catalog.getCatalogFromRemoteUrl(storeId: string, request?: ShowCatalogRequest): Promise<CatalogItem[]>
```

Fetches catalog content from the remote catalog URL.

A catalog item is either a category or a products collection, and carries the object
matching its `type`:

```ts
if (item.type === 'products_collection') {
  item.products_collection; // ProductsCollection
} else {
  item.category; // Category
}
```

Collections appear only in manual catalogs — automatic catalogs contain categories only.

### Categories

#### `getCategories`

```ts
zenky.categories.getCategories(storeId: string, request?: CategoriesListRequest): Promise<PaginatedResponse<Category>>
```

Returns the categories list (paginated).

#### `getCategoriesTree`

```ts
zenky.categories.getCategoriesTree(storeId: string, request?: InclusionRequest): Promise<NestedCategory[]>
```

Returns categories as a nested tree.

#### `getCategory`

```ts
zenky.categories.getCategory(storeId: string, categoryId: string, request?: InclusionRequest): Promise<Category>
```

Returns a category by ID.

#### `getFeaturesGroups`

```ts
zenky.categories.getFeaturesGroups(storeId: string, categoryId: string): Promise<FeaturesGroup[]>
```

Returns grouped feature definitions for a category.

#### `getFeatures`

```ts
zenky.categories.getFeatures(storeId: string, categoryId: string): Promise<Feature[]>
```

Returns flat feature definitions for a category.

### Products

#### `getProducts`

```ts
zenky.products.getProducts(storeId: string, request?: ListProductsRequest): Promise<PaginatedResponse<Product>>
```

Returns a product list (paginated) with filters, search, and ordering.

#### `getProduct`

```ts
zenky.products.getProduct(storeId: string, productId: string, request?: ViewProductRequest): Promise<Product>
```

Returns a product by ID, optionally with included related data.

#### `getProductVariantPrice`

```ts
zenky.products.getProductVariantPrice(
  storeId: string,
  productId: string,
  variantId: string,
  request: ProductVariantPriceCalculationRequest,
): Promise<ProductVariantPriceCalculation>
```

Calculates variant price using selected modifiers and location context.

#### `getProductRestrictions`

```ts
zenky.products.getProductRestrictions(
  storeId: string,
  productId: string,
  request: GetProductRestrictionsRequest,
): Promise<EvaluatedRestriction[]>
```

Returns product restrictions with the evaluated `is_blocking` flag for each entry. `city_id` is required — the endpoint returns `404` if it is missing.

`Product.restrictions?: ProductRestriction[]` (returned from `getProducts` / `getProduct`) carries the raw list without `is_blocking` — use this method or read `order.variants[].restrictions` (which arrives already evaluated) to know whether a restriction currently blocks ordering.

When a checkout is rejected because of a blocking restriction, the API returns `ZenkyError` with `err.error_code === OrderErrorCode.ProductsRestrictionBlocking` (`'orders.products.restriction_blocking'`).

### Addresses

#### `getAddressSuggestions`

```ts
zenky.addresses.getAddressSuggestions(
  storeId: string,
  request: AddressSuggestionsRequest,
): Promise<AddressSuggestions>
```

Returns address autocomplete suggestions for delivery forms.

### Orders

### Overview

Orders API has two auth models:

- customer Bearer token via `apiToken`/`api_token`
- order token via `OrderCredentials`

When the `credentials` argument is provided as a plain string, that string is used as the `orderId`.

#### `PaymentMethod`

Identifiers of supported order payment methods. Used in `OrderPaymentMethod.id` and `OrderPaymentMethodRequest.method`.

```ts
enum PaymentMethod {
  Cash = 'cash',
  CreditCard = 'credit-card',
  MobileBank = 'mobile_bank',
  CloudPayments = 'cloudpayments',
  YooKassa = 'yookassa',
  CardToken = 'card_token',
  Bonuses = 'bonuses',
  Alfa = 'alfa',
  Sbp = 'sbp',
}
```

#### `RecommendationsBlock`

Identifies the recommendations block a product was added to the cart from. Used in `OrderProductVariantRequest.recommendations_block`.

```ts
enum RecommendationsBlock {
  ProductCard = 'product_card',
  Cart = 'cart',
}
```

### Order List and Cart Management

#### `getOrders`

```ts
zenky.orders.getOrders(
  storeId: string,
  request?: ListOrdersRequest,
  apiToken?: string | null,
): Promise<PaginatedResponse<Order>>
```

Returns the customer orders list.

#### `createOrder`

```ts
zenky.orders.createOrder(
  storeId: string,
  request: CreateOrderRequest,
  apiToken?: string | null,
): Promise<Order>
```

Creates a new order in a specific city.

#### `getOrder`

```ts
zenky.orders.getOrder(storeId: string, credentials: OrderCredentials, request?: InclusionRequest): Promise<Order>
```

Returns full order data by credentials. `with: 'packages'` loads `Order.packages` (read-only packaging lines attached by the backend, recalculated whenever cart contents or delivery method change).

#### `addProductVariantToOrder`

```ts
zenky.orders.addProductVariantToOrder(
  storeId: string,
  credentials: OrderCredentials,
  request: OrderProductVariantRequest,
): Promise<Order>
```

Adds a product variant to the order cart.

Pass the optional `recommendations_block` (see `RecommendationsBlock`) when the variant is added from a recommendations block — `'product_card'` for the product card block, `'cart'` for the cart block. Omit it for regular add-to-cart actions. The field is only meaningful here; `removeProductVariantFromOrder` shares the same request type but ignores it.

#### `removeProductVariantFromOrder`

```ts
zenky.orders.removeProductVariantFromOrder(
  storeId: string,
  credentials: OrderCredentials,
  request: OrderProductVariantRequest,
): Promise<Order>
```

Removes a product variant from the cart (or decreases quantity).

#### `checkProducts`

```ts
zenky.orders.checkProducts(storeId: string, credentials: OrderCredentials): Promise<OrderCartCheckerResult>
```

Validates cart items for availability and price consistency.

#### `cancelOrder`

```ts
zenky.orders.cancelOrder(storeId: string, credentials: OrderCredentials): Promise<boolean>
```

Cancels an order.

#### `submitOrderReview`

```ts
zenky.orders.submitOrderReview(
  storeId: string,
  credentials: OrderCredentials,
  request: SubmitOrderReviewRequest,
): Promise<OrderReview>
```

Submits a review for an order — only allowed while `Order.can_review` is `true` (orders in the `completed` status). `request` needs at least one of `score` (1-5) or `comment`; the API validates that too. Photos are attached beforehand via `MediaResource.upload` (`owner_type: 'order'`, `owner_id: <orderId>`, `collection: 'order_reviews'`) and come back on the order through the `review` inclusion (`with=review` on `getOrder`/`getOrders`), which also carries the store's `reply`/`replied_at` once answered.

#### `resendOrderConfirmationCode`

```ts
zenky.orders.resendOrderConfirmationCode(
  storeId: string,
  credentials: OrderCredentials,
  request?: ResendOrderConfirmationCodeRequest,
): Promise<boolean>
```

Resends the order confirmation code. Accepts the optional `method` (see `ConfirmationMethod`), so a customer can retry over a different channel than the original checkout confirmation.

The `boolean` return is temporary. The API answers with `OrderConfirmationCodeResendResult` (`{ success, method }`), and that `method` is the only way to learn the channel when `method` was omitted from the request and the store default applied. The return type changes to that object in the next major release — do not annotate call sites as `boolean`.

#### `confirmOrder`

```ts
zenky.orders.confirmOrder(
  storeId: string,
  credentials: OrderCredentials,
  request: ConfirmOrderRequest,
): Promise<boolean>
```

Confirms order submission with a code.

### Checkout Preparation: Customer

#### `setOrderCustomer`

```ts
zenky.orders.setOrderCustomer(
  storeId: string,
  credentials: OrderCredentials,
  request: SetOrderCustomerRequest,
): Promise<boolean>
```

Sets customer identity and contact details for checkout.

### Checkout Preparation: Order Fields

#### `setOrderFields`

```ts
zenky.orders.setOrderFields(
  storeId: string,
  credentials: OrderCredentials,
  request: SetOrderFieldsRequest,
): Promise<boolean>
```

Replaces all field values of the order with the passed `fields` (`{ id, value }`). Available fields come from `getOrderSettings().fields`, saved values are returned in `Order.fields` (`with: 'fields'`).

#### `clearOrderFields`

```ts
zenky.orders.clearOrderFields(storeId: string, credentials: OrderCredentials): Promise<boolean>
```

Removes all field values from the order.

### Checkout Preparation: Address / Delivery

#### `setOrderDeliveryMethod`

```ts
zenky.orders.setOrderDeliveryMethod(
  storeId: string,
  credentials: OrderCredentials,
  request: SetOrderDeliveryRequest,
): Promise<Order>
```

Sets delivery mode (delivery, pickup, on-premise) and delivery details.

#### `setOrderDeliveryInterval`

```ts
zenky.orders.setOrderDeliveryInterval(
  storeId: string,
  credentials: OrderCredentials,
  request: SetOrderDeliveryIntervalRequest,
): Promise<Order>
```

Binds a delivery interval to the order without touching the delivery address, stock, or method.
Returns the updated order. The bound interval can be inspected via `order.delivery_interval` (use `getOrder` with `with: 'delivery_interval'` to load the field).

#### `resetOrderDeliveryInterval`

```ts
zenky.orders.resetOrderDeliveryInterval(
  storeId: string,
  credentials: OrderCredentials,
): Promise<boolean>
```

Removes the previously bound delivery interval from the order.

#### `setOrderDeliveryTime`

```ts
zenky.orders.setOrderDeliveryTime(
  storeId: string,
  credentials: OrderCredentials,
  request: SetOrderDeliveryTimeRequest,
): Promise<Order>
```

Sets a deferred delivery time on the order, independently of the delivery method.
`deliver_at` is a `YYYY-MM-DD HH:MM` string in the city timezone (for example, `"2021-07-20 19:00"`). Returns the updated order.

#### `resetOrderDeliveryTime`

```ts
zenky.orders.resetOrderDeliveryTime(
  storeId: string,
  credentials: OrderCredentials,
): Promise<boolean>
```

Removes the previously set delivery time from the order.

### Checkout Preparation: Payments

#### `setOrderPayments`

```ts
zenky.orders.setOrderPayments(
  storeId: string,
  credentials: OrderCredentials,
  request: SetOrderPaymentsRequest,
): Promise<Order>
```

Sets one or multiple payment parts for the order.

### Checkout Preparation: Promocode

#### `getOrderPromocode`

```ts
zenky.orders.getOrderPromocode(
  storeId: string,
  credentials: OrderCredentials,
  request: SetOrderPromocodeRequest,
): Promise<OrderPromocode | null>
```

Returns current promocode details for the order.

#### `setOrderPromocode`

```ts
zenky.orders.setOrderPromocode(
  storeId: string,
  credentials: OrderCredentials,
  request: SetOrderPromocodeRequest,
): Promise<OrderPromocode>
```

Applies a promocode to the order.

#### `removeOrderPromocode`

```ts
zenky.orders.removeOrderPromocode(storeId: string, credentials: OrderCredentials): Promise<boolean>
```

Removes the currently applied promocode.

### Checkout Preparation: Options

#### `getOrderSettings`

```ts
zenky.orders.getOrderSettings(storeId: string, credentials: OrderCredentials): Promise<OrderSettings>
```

Returns available checkout options (delivery methods, payment methods, and option metadata).

### Checkout and Redirects

#### `checkoutOrder`

```ts
zenky.orders.checkoutOrder(
  storeId: string,
  credentials: OrderCredentials,
  request: OrderCheckoutRequest,
): Promise<OrderCheckoutResult>
```

Submits the order and returns confirmation and online-payment requirements.
`online_payment.url` is the payment page URL and `online_payment.transaction_id` is the online payment transaction.
For SBP payments `online_payment.action` holds an `SbpPaymentAction` (see [SBP Payments](#sbp-payments)).
`online_payment.payment_page_url` is deprecated: the API does not return it.

#### `getOrderCheckoutUrl`

```ts
zenky.orders.getOrderCheckoutUrl(
  storeId: string,
  credentials: OrderCredentials,
  redirectUrl?: string,
): Promise<string>
```

Returns checkout page URL for redirect-based flow.

#### `getOnlinePaymentRedirect`

```ts
zenky.orders.getOnlinePaymentRedirect(
  storeId: string,
  credentials: OrderCredentials,
  transactionId: string,
  request?: OnlinePaymentRedirectRequest,
): Promise<OnlinePaymentRedirect | null>
```

Returns a redirect URL for an online payment transaction (if available).
For SBP payments the response also contains `action` (`SbpPaymentAction`).

#### `retryOnlinePayment`

```ts
zenky.orders.retryOnlinePayment(
  storeId: string,
  credentials: OrderCredentials,
  request?: OnlinePaymentRedirectRequest,
): Promise<RetryOnlinePaymentResult | null>
```

Retries an online payment for the order and returns a fresh redirect URL (if available) and the payment `transaction_id`.
Used for providers that support retrying a failed payment without creating a new transaction (for example, Альфа-Банк).
For SBP payments the response also contains `action` (`SbpPaymentAction`).

### SBP Payments

SBP payments use `PaymentMethod.Sbp` (`sbp`). The checkout result, `getOnlinePaymentRedirect` and
`retryOnlinePayment` return an `SbpPaymentAction` in `action` when the storefront may show the SBP payment:

- `supports_member_selection` — whether the bank list (`getSbpMembers`) can be used;
- `redirect_url` — SBP payment link;
- `qr_image_url` — signed URL of the QR code image (usable as `<img src>`), or `null`;
- `expires_at` — ISO 8601 payment expiration time, or `null`.

#### `getSbpMembers`

```ts
zenky.orders.getSbpMembers(
  storeId: string,
  credentials: OrderCredentials,
  transactionId: string,
  request?: ListSbpMembersRequest, // { platform?: SbpPlatform }
): Promise<SbpMember[]>
```

Returns banks available for the SBP payment. `platform` (`SbpPlatform.Desktop` by default, `Android`, `Ios`)
selects the bank app link returned in `SbpMember.url`. The backend orders the list: up to three recently used
banks first (`last_used: true`), then the rest. The SDK does not reorder it.

#### `recordSbpMemberUsage`

```ts
zenky.orders.recordSbpMemberUsage(
  storeId: string,
  credentials: OrderCredentials,
  transactionId: string,
  request: RecordSbpMemberUsageRequest, // { member_id: string }
): Promise<boolean>
```

Remembers the bank the customer picked so it is listed first next time. Throws on 404 (not an SBP transaction,
the payment cannot be shown, or unknown bank) and on 409 `acquiring.sbp.member_usage_conflict`.

### Totals and Loyalty Calculations

#### `getOrderBonusesPreview`

```ts
zenky.orders.getOrderBonusesPreview(
  storeId: string,
  credentials: OrderCredentials,
  amount: number | string,
): Promise<OrderCheckoutBonusesPreview>
```

Calculates how many bonuses can be applied and what amount remains unpaid.

#### `getOrderTotal`

```ts
zenky.orders.getOrderTotal(storeId: string, credentials: OrderCredentials): Promise<OrderCheckoutTotal>
```

Returns full checkout totals, including discounts, delivery, bonuses, and payments. `OrderCheckoutTotal.packaging_price` is the packaging cost already included in `total`. `min_price` and `free_delivery_price` are the order thresholds resolved by the backend (delivery zone, then city, then store settings); compare them with `discounted_products_total`, the products total after discounts. Whether a storefront should show these progress bars is controlled by `Store.settings.orders.progress_bars`.

### Loyalty Transactions and Rewards

#### `getOrderBonusesTransactions`

```ts
zenky.orders.getOrderBonusesTransactions(
  storeId: string,
  credentials: OrderCredentials,
  request?: ListBonusesTransactionsRequest,
): Promise<PaginatedResponse<BonusesTransaction>>
```

Returns bonus transactions linked to this order.

#### `getOrderCashbackTransaction`

```ts
zenky.orders.getOrderCashbackTransaction(storeId: string, credentials: OrderCredentials): Promise<BonusesTransaction>
```

Returns cashback transaction data for the order.

#### `checkPromotionsSync`

```ts
zenky.orders.checkPromotionsSync(storeId: string, credentials: OrderCredentials): Promise<CheckPromotionsSyncResponse>
```

Checks promotions synchronously via `POST /loyalty/promotions/check/sync`. The response contains
`events` (`orders.reload`, `orders.rewards.reload`, `orders.rewards.display_selection`) and
nullable `closest_promotion`. Process these events from the response rather than WebSocket.
An empty `events` array completes the check without further actions.

For reward selection, pass both `promotion_id` and `promotion_reward_id` to
`products.getProducts`. Use the returned variant `price` and `original_price`.
An order item's `is_reward` marks a reward; `is_free_reward` distinguishes a free reward.
Paid rewards retain their actual `unit_price` and `total_price`.

#### `dispatchPromotionsChecker`

```ts
zenky.orders.dispatchPromotionsChecker(storeId: string, credentials: OrderCredentials): Promise<boolean>
```

Triggers a promotions re-check for the order.

#### `getOrderPromotionRewards`

```ts
zenky.orders.getOrderPromotionRewards(storeId: string, credentials: OrderCredentials): Promise<OrderPromotionReward>
```

Returns calculated promotion rewards for the order.

### Payment Receipts

#### `getCloudpaymentsReceipt`

```ts
zenky.orders.getCloudpaymentsReceipt(
  storeId: string,
  credentials: OrderCredentials,
  transactionId: string,
): Promise<CloudpaymentsTransactionReceipt>
```

Returns CloudPayments receipt data for a transaction.

### Collections

#### `getCollections`

```ts
zenky.collections.getCollections(
  storeId: string,
  request?: CollectionsListRequest,
): Promise<PaginatedResponse<ProductsCollection>>
```

Returns product collections with pagination, search, and ordering.

#### `getCollection`

```ts
zenky.collections.getCollection(storeId: string, id: string): Promise<ProductsCollection>
```

Returns a product collection by ID.

### Offers

#### `getOffers`

```ts
zenky.offers.getOffers(storeId: string, request?: ListRequest): Promise<PaginatedResponse<Offer>>
```

Returns offers list with pagination, search, and optional includes.

#### `getOffer`

```ts
zenky.offers.getOffer(storeId: string, offerId: string, request?: InclusionRequest): Promise<Offer>
```

Returns an offer by ID.

### Articles

#### `getArticleCategories`

```ts
zenky.articles.getArticleCategories(storeId: string): Promise<PaginatedResponse<ArticleCategory>>
```

Returns article categories.

#### `getArticleCategory`

```ts
zenky.articles.getArticleCategory(storeId: string, categoryId: string): Promise<ArticleCategory>
```

Returns an article category by ID.

#### `getArticles`

```ts
zenky.articles.getArticles(storeId: string, request?: ListArticlesRequest): Promise<PaginatedResponse<Article>>
```

Returns articles list (supports filters and pagination).

#### `getArticle`

```ts
zenky.articles.getArticle(storeId: string, articleId: string, request?: InclusionRequest): Promise<Article>
```

Returns an article by ID.

### Feedback

#### `createFeedback`

```ts
zenky.feedback.createFeedback(storeId: string, request: FeedbackRequest): Promise<Feedback>
```

Submits customer feedback.

#### `createCallback`

```ts
zenky.feedback.createCallback(storeId: string, request: CallbackRequest): Promise<boolean>
```

Creates a callback request.

### Loyalty

#### `getBonusesLevels`

```ts
zenky.loyalty.getBonusesLevels(storeId: string): Promise<BonusesLevel[]>
```

Returns available loyalty bonus levels for the store.

### Creatives

Banners and stories. Returned in the order configured in the admin panel, without pagination.
The `sales_channel_id` query parameter is required — the API returns an empty list if it is omitted.
Pass `city_id` to additionally filter creatives bound to a specific city (creatives without a city binding are always returned).

#### `getCreatives`

```ts
zenky.creatives.getCreatives(storeId: string, request: CreativesRequest): Promise<Creative[]>
```

Returns all creatives (horizontal banners, vertical banners and stories) configured for the given sales channel.

Each `Creative` exposes:
- `items[]` — main media files; for `horizontal_banner` contains `desktop` + `mobile_web` slots, for `vertical_banner` and `story` contains a single `default` slot (story cover).
- `action` — click action for `horizontal_banner` and `vertical_banner`; `null` for `story` (story actions are per-slide).
- `slides[]` — story slides (up to 10), present only for `type === 'story'`.

Click actions (`CreativeAction`) come in three kinds:
- `open_link` — navigate to a product / category / products collection / offer / article / custom URL. `link.target` shape depends on `link.type`: for `product` / `category` / `offer` / `article` it is `{ id, slug, short_id }`; for `products_collection` it is `{ id }`; for `custom_url` it is a plain URL string.
- `add_product_to_cart` — slides only; carries `product` (`{ id, slug, short_id, name }`) and `product_variant` (`{ id, price, original_price }`).
- `apply_promocode` — slides only; carries `promocode: string`.

### Commerce Events

Storefront commerce analytics events (page views, product views, cart changes, checkout starts, banner clicks). Send events in batches — the API accepts a `{ events: CommerceEvent[] }` payload and reports per-event acceptance.

#### `create`

```ts
zenky.events.create(
  storeId: string,
  request: CommerceEventsRequest,
  apiToken?: string,
): Promise<CommerceEventsResult>
```

Publishes a batch of commerce events. Pass `apiToken` when the customer is authenticated; for guests, send `anonymous_id` on each event and omit the token.

Each `CommerceEvent` requires `event_id`, `event_name` (see `CommerceEventName`), `schema_version: 1`, `occurred_at` (ISO-8601 UTC) and `source` (`'web'` or `'mobile'`). `order_id` is required for `product_added_to_cart`, `product_removed_from_cart`, `cart_viewed` and `checkout_started`. `context` and `properties` are free-form key/value bags.

The response includes per-event outcome (`accepted` / `duplicate` / `rejected` / `failed`) via `items[]`, plus aggregate counts.

To attribute guest activity to a submitted order, forward the same `session_id` / `anonymous_id` to `checkoutOrder` via `OrderCheckoutRequest`.

### Media

File uploads. Currently scoped to order-review photos only (`owner_type: 'order'`, `collection: 'order_reviews'`); other owner types/collections aren't accepted by the API yet.

#### `upload`

```ts
zenky.media.upload(storeId: string, request: UploadMediaRequest, apiToken?: string | null): Promise<UploadedMedia>
```

Uploads a JPEG/PNG file (max 12 MB) as `multipart/form-data`. `request.owner_id` is the id of the entity the file is attached to (an order id for review photos). Returns `{ id, url, token }` — `token` is a one-time delete token, not `apiToken`, and must be passed to `delete()` to remove the file.

#### `delete`

```ts
zenky.media.delete(storeId: string, mediaId: string, token: string, apiToken?: string | null): Promise<boolean>
```

Deletes an uploaded file. `token` is the delete token returned by `upload()`, not `apiToken` — without it the request is rejected.

## Example IDs Used in This Document

- `storeId`: `7b7f3f8c-2d8d-4f58-9f58-4d8b8a1d6c11`
- `orderId`: `f6d9f5a1-2b44-4f9c-95ae-5ec5f6dcd552`
- `cityId`: `bf6a0ce3-4d99-4c0e-90ec-b8f31fd8bf2f`
- `productId`: `fa2c7082-f4cc-4ff3-b2b8-e8af8fdfebf9`
- `variantId`: `5ad8f329-2c9f-4fef-bc16-c7cbcf9f1fd6`
- `categoryId`: `24fb0e5b-4c8a-4c8d-8051-f4c0703812a0`
- `collectionId`: `cbf21213-81de-4f4a-85d1-6a5af47ecf7e`
- `offerId`: `36bbf4b9-f4bb-4222-9a6e-52df0db5a8db`
- `articleId`: `2f53be16-5a53-4f6f-97c7-4dd182d4c876`
- `articleCategoryId`: `8e160fbf-fef5-4e6b-ac96-7f3480fd9a5e`
- `addressId`: `9dbfe5b7-c9ac-4a97-a2e6-8353eca656f0`
- `paymentMethodId`: `4f8c5fa7-1f5d-4383-b2cc-d909f86f72f9`
- `transactionId`: `3c7ad2d8-0d8e-4259-a7de-c706d2f6f66d`

## Type Index

In the source repository, payload and response types are organized in these files:

- `client/types.ts`
- `types.ts`
- `products/types.ts`
- `orders/types.ts`
- `customers/types.ts`
- `authentication/types.ts`
- `categories/types.ts`
- `collections/types.ts`
- `offers/types.ts`
- `articles/types.ts`
- `feedback/types.ts`
- `loyalty/types.ts`
- `store/types.ts`
- `addresses/types.ts`

Root export note: `src/index.ts` re-exports all public modules, including `authentication/*`. Authentication types and enums (`TokenType`, `LoginRequest`, `ConfirmationMethod`, VK types etc.) can be imported directly from the package root.

## Appendix: Common Interfaces

These are shared SDK contracts used across multiple resources.

#### `ZenkyError`

Used when an API request fails (non-2xx response).

```ts
class ZenkyError extends Error {
  public readonly err: ApiError | null;
}
```

#### `ApiError`

Used as structured error payload returned by backend APIs.

```ts
interface ApiError {
  message: string;
  original_message: string;
  http_code: number;
  error_code: string;
  meta: any;
}
```

#### `ClientConfig`

Used when creating `new ZenkyStorefront(config)` to control client behavior.

```ts
interface ClientConfig {
  baseUrl?: string;
  baseAuthUrl?: string;
  token?: string;
  client?: string;
  timezone?: string;
  fetchOptions?: any;
}
```

#### `InclusionRequest`

Used in endpoints that support including related entities via `with`.

```ts
interface InclusionRequest {
  with?: string;
}
```

#### `PaginationRequest`

Used for paginated list endpoints to select page and page size.

```ts
interface PaginationRequest {
  count?: number;
  page?: number;
}
```

#### `SearchRequest`

Used in list endpoints that support text search.

```ts
interface SearchRequest {
  search?: string;
}
```

#### `OrderingRequest`

Used in list endpoints that support sorting.

```ts
interface OrderingRequest {
  order_by?: string;
}
```

#### `ListRequest`

Used as a combined base request type for many list endpoints.

```ts
interface ListRequest extends PaginationRequest, InclusionRequest, SearchRequest, OrderingRequest {
  //
}
```

#### `Pagination`

Used in paginated responses to describe current paging state and navigation.

```ts
interface Pagination {
  total: number;
  count: number;
  per_page: number;
  current_page: number;
  total_pages: number;
  links: {
    previous?: string | null;
    next?: string | null;
  };
  has_previous_page: boolean;
  has_next_page: boolean;
  elements: {
    type: 'page' | 'placeholder';
    page: number | null;
    active: boolean;
  }[];
}
```

#### `PaginatedResponse<T>`

Used as the standard return shape for list methods.

```ts
interface PaginatedResponse<T> {
  items: T[];
  pagination: Pagination;
}
```

#### `Phone`

Used in response models where a normalized phone object is returned.

```ts
interface Phone {
  number: string;
  country: string;
  national: string;
}
```

#### `PhoneRequest`

Used in request payloads where a phone number is sent to API methods.

```ts
interface PhoneRequest {
  number: string;
  country: string;
}
```

#### `RecaptchaRequest`

Used in request payloads for endpoints protected by reCAPTCHA.

```ts
interface RecaptchaRequest {
  recaptcha?: {
    token: string;
  };
}
```

#### `OrderCredentials`

Used in Orders methods that can be authorized by order ID/token and optionally by customer Bearer token.

```ts
type OrderCredentials =
  | string
  | {
      id: string;
      token: string;
      api_token?: string;
    };
```
