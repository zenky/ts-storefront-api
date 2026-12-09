import { AbstractResource } from "../client/resource.ts";
import { InclusionRequest, PaginatedResponse } from "../client/types.ts";
import { BonusesTransaction, ListBonusesTransactionsRequest } from "../loyalty/types.ts";
import {
  CheckPromotionsSyncResponse,
  CloudpaymentsTransactionReceipt,
  ConfirmOrderRequest,
  CreateOrderRequest,
  ListOrdersRequest,
  ListSbpMembersRequest,
  OnlinePaymentRedirect,
  OnlinePaymentRedirectRequest,
  Order,
  OrderCartCheckerResult,
  OrderCheckoutBonusesPreview,
  OrderCheckoutRequest,
  OrderCheckoutResult,
  OrderCheckoutTotal,
  OrderCredentials,
  OrderProductVariantRequest,
  OrderPromocode,
  OrderPromotionReward,
  OrderReview,
  OrderSettings,
  RecordSbpMemberUsageRequest,
  ResendOrderConfirmationCodeRequest,
  RetryOnlinePaymentResult,
  SbpMember,
  SetOrderCustomerRequest,
  SetOrderDeliveryIntervalRequest,
  SetOrderDeliveryRequest,
  SetOrderDeliveryTimeRequest,
  SetOrderFieldsRequest,
  SetOrderPaymentsRequest,
  SetOrderPromocodeRequest,
  SubmitOrderReviewRequest,
} from "./types.ts";

export class OrdersResource extends AbstractResource {
  protected getOrderUrl(
    storeId: string,
    credentials: OrderCredentials,
    path: string,
    request?: any,
  ): string {
    const orderId = typeof credentials === 'string' ? credentials : credentials.id;
    const orderToken = typeof credentials === 'string' ? undefined : credentials.token;

    return this.getStoreUrl(
      storeId,
      `/orders/${encodeURIComponent(orderId)}${path}${orderToken ? '?token=' + encodeURIComponent(orderToken) : ''}`,
      request,
    );
  }

  protected getApiToken(credentials: OrderCredentials): undefined | string {
    if (typeof credentials === 'string' || typeof credentials.api_token === 'undefined') {
      return undefined;
    }

    return credentials.api_token;
  }

  async getOrders(
    storeId: string,
    request?: ListOrdersRequest,
    apiToken?: string | null,
  ): Promise<PaginatedResponse<Order>> {
    const url = this.getStoreUrl(storeId, '/orders', request);

    return this.getPaginatedResponse<Order>(
      await this.client.request('GET', url, undefined, apiToken),
    );
  }

  async createOrder(
    storeId: string,
    request: CreateOrderRequest,
    apiToken?: string | null,
  ): Promise<Order> {
    const url = this.getStoreUrl(storeId, '/orders');

    return this.getResponse(await this.client.request('POST', url, request, apiToken));
  }

  async getOrder(
    storeId: string,
    credentials: OrderCredentials,
    request?: InclusionRequest,
  ): Promise<Order> {
    const url = this.getOrderUrl(storeId, credentials, '', request);

    return this.getResponse<Order>(
      await this.client.request('GET', url, undefined, this.getApiToken(credentials)),
    );
  }

  async getOrderSettings(storeId: string, credentials: OrderCredentials): Promise<OrderSettings> {
    const url = this.getOrderUrl(storeId, credentials, '/settings');

    return this.getResponse<OrderSettings>(
      await this.client.request('GET', url, undefined, this.getApiToken(credentials)),
    );
  }

  async addProductVariantToOrder(
    storeId: string,
    credentials: OrderCredentials,
    request: OrderProductVariantRequest,
  ): Promise<Order> {
    const url = this.getOrderUrl(storeId, credentials, '/products');

    return this.getResponse<Order>(
      await this.client.request('POST', url, request, this.getApiToken(credentials)),
    );
  }

  async removeProductVariantFromOrder(
    storeId: string,
    credentials: OrderCredentials,
    request: OrderProductVariantRequest,
  ): Promise<Order> {
    const url = this.getOrderUrl(storeId, credentials, '/products/remove');

    return this.getResponse<Order>(
      await this.client.request('POST', url, request, this.getApiToken(credentials)),
    );
  }

  async checkProducts(
    storeId: string,
    credentials: OrderCredentials,
  ): Promise<OrderCartCheckerResult> {
    const url = this.getOrderUrl(storeId, credentials, '/products/check');

    return this.getResponse<OrderCartCheckerResult>(
      await this.client.request('POST', url, undefined, this.getApiToken(credentials)),
    );
  }

  async getOrderCheckoutUrl(
    storeId: string,
    credentials: OrderCredentials,
    redirectUrl?: string,
  ): Promise<string> {
    const url = this.getOrderUrl(storeId, credentials, '/checkout/url');

    const response = this.getResponse<{ url: string }>(
      await this.client.request(
        'POST',
        url,
        { redirect_url: redirectUrl },
        this.getApiToken(credentials),
      ),
    );

    return response.url;
  }

  async setOrderCustomer(
    storeId: string,
    credentials: OrderCredentials,
    request: SetOrderCustomerRequest,
  ): Promise<boolean> {
    const url = this.getOrderUrl(storeId, credentials, '/checkout/customer');

    await this.client.request('POST', url, request, this.getApiToken(credentials));

    return true;
  }

  async setOrderFields(
    storeId: string,
    credentials: OrderCredentials,
    request: SetOrderFieldsRequest,
  ): Promise<boolean> {
    const url = this.getOrderUrl(storeId, credentials, '/checkout/fields');

    await this.client.request('POST', url, request, this.getApiToken(credentials));

    return true;
  }

  async clearOrderFields(storeId: string, credentials: OrderCredentials): Promise<boolean> {
    const url = this.getOrderUrl(storeId, credentials, '/checkout/fields');

    await this.client.request('DELETE', url, undefined, this.getApiToken(credentials));

    return true;
  }

  async setOrderDeliveryMethod(
    storeId: string,
    credentials: OrderCredentials,
    request: SetOrderDeliveryRequest,
  ): Promise<Order> {
    const url = this.getOrderUrl(storeId, credentials, '/checkout/delivery');

    return this.getResponse<Order>(
      await this.client.request('POST', url, request, this.getApiToken(credentials)),
    );
  }

  async setOrderDeliveryInterval(
    storeId: string,
    credentials: OrderCredentials,
    request: SetOrderDeliveryIntervalRequest,
  ): Promise<Order> {
    const url = this.getOrderUrl(storeId, credentials, '/checkout/delivery/interval');
    const body = {
      delivery_interval: {
        date: request.date,
        id: request.interval_id,
      },
    };

    return this.getResponse<Order>(
      await this.client.request('POST', url, body, this.getApiToken(credentials)),
    );
  }

  async resetOrderDeliveryInterval(
    storeId: string,
    credentials: OrderCredentials,
  ): Promise<boolean> {
    const url = this.getOrderUrl(storeId, credentials, '/checkout/delivery/interval');

    await this.client.request('DELETE', url, null, this.getApiToken(credentials));

    return true;
  }

  async setOrderDeliveryTime(
    storeId: string,
    credentials: OrderCredentials,
    request: SetOrderDeliveryTimeRequest,
  ): Promise<Order> {
    const url = this.getOrderUrl(storeId, credentials, '/checkout/delivery/time');

    return this.getResponse<Order>(
      await this.client.request('POST', url, request, this.getApiToken(credentials)),
    );
  }

  async resetOrderDeliveryTime(storeId: string, credentials: OrderCredentials): Promise<boolean> {
    const url = this.getOrderUrl(storeId, credentials, '/checkout/delivery/time');

    await this.client.request('DELETE', url, null, this.getApiToken(credentials));

    return true;
  }

  async setOrderPayments(
    storeId: string,
    credentials: OrderCredentials,
    request: SetOrderPaymentsRequest,
  ): Promise<Order> {
    const url = this.getOrderUrl(storeId, credentials, '/checkout/payments');

    return this.getResponse<Order>(
      await this.client.request('POST', url, request, this.getApiToken(credentials)),
    );
  }

  async getOrderPromocode(
    storeId: string,
    credentials: OrderCredentials,
    request: SetOrderPromocodeRequest,
  ): Promise<OrderPromocode | null> {
    const url = this.getOrderUrl(storeId, credentials, '/checkout/promocode');

    return this.getResponse<OrderPromocode | null>(
      await this.client.request('GET', url, request, this.getApiToken(credentials)),
    );
  }

  async setOrderPromocode(
    storeId: string,
    credentials: OrderCredentials,
    request: SetOrderPromocodeRequest,
  ): Promise<OrderPromocode> {
    const url = this.getOrderUrl(storeId, credentials, '/checkout/promocode');

    return this.getResponse<OrderPromocode>(
      await this.client.request('POST', url, request, this.getApiToken(credentials)),
    );
  }

  async removeOrderPromocode(storeId: string, credentials: OrderCredentials): Promise<boolean> {
    const url = this.getOrderUrl(storeId, credentials, '/checkout/promocode');

    await this.client.request('DELETE', url, null, this.getApiToken(credentials));

    return true;
  }

  async getOrderBonusesPreview(
    storeId: string,
    credentials: OrderCredentials,
    amount: number | string,
  ): Promise<OrderCheckoutBonusesPreview> {
    const url = this.getOrderUrl(storeId, credentials, `/checkout/payments/bonuses`, { amount });

    return this.getResponse<OrderCheckoutBonusesPreview>(
      await this.client.request('GET', url, undefined, this.getApiToken(credentials)),
    );
  }

  async getOrderTotal(storeId: string, credentials: OrderCredentials): Promise<OrderCheckoutTotal> {
    const url = this.getOrderUrl(storeId, credentials, `/checkout/total`);

    return this.getResponse<OrderCheckoutTotal>(
      await this.client.request('GET', url, undefined, this.getApiToken(credentials)),
    );
  }

  async checkoutOrder(
    storeId: string,
    credentials: OrderCredentials,
    request: OrderCheckoutRequest,
  ): Promise<OrderCheckoutResult> {
    const url = this.getOrderUrl(storeId, credentials, `/checkout`);

    return this.getResponse<OrderCheckoutResult>(
      await this.client.request('POST', url, request, this.getApiToken(credentials)),
    );
  }

  async confirmOrder(
    storeId: string,
    credentials: OrderCredentials,
    request: ConfirmOrderRequest,
  ): Promise<boolean> {
    const url = this.getOrderUrl(storeId, credentials, `/confirm`);

    await this.client.request('POST', url, request, this.getApiToken(credentials));

    return true;
  }

  async cancelOrder(storeId: string, credentials: OrderCredentials): Promise<boolean> {
    const url = this.getOrderUrl(storeId, credentials, `/cancel`);

    await this.client.request('POST', url, undefined, this.getApiToken(credentials));

    return true;
  }

  /**
   * Resends the order confirmation code.
   *
   * The `boolean` return is temporary: the API answers with
   * `OrderConfirmationCodeResendResult`, and the discarded `method` is the only way
   * to learn the channel when `request.method` was omitted and the store default
   * applied. The return type changes to that object in the next major release, so
   * do not annotate call sites as `boolean`.
   */
  async resendOrderConfirmationCode(
    storeId: string,
    credentials: OrderCredentials,
    request?: ResendOrderConfirmationCodeRequest,
  ): Promise<boolean> {
    const url = this.getOrderUrl(storeId, credentials, `/confirm/resend`);

    await this.client.request('POST', url, request, this.getApiToken(credentials));

    return true;
  }

  async submitOrderReview(
    storeId: string,
    credentials: OrderCredentials,
    request: SubmitOrderReviewRequest,
  ): Promise<OrderReview> {
    const url = this.getOrderUrl(storeId, credentials, '/review');

    return this.getResponse<OrderReview>(
      await this.client.request('POST', url, request, this.getApiToken(credentials)),
    );
  }

  async getOrderBonusesTransactions(
    storeId: string,
    credentials: OrderCredentials,
    request?: ListBonusesTransactionsRequest,
  ): Promise<PaginatedResponse<BonusesTransaction>> {
    const url = this.getOrderUrl(storeId, credentials, `/loyalty/transactions`, request);

    return this.getPaginatedResponse<BonusesTransaction>(
      await this.client.request('GET', url, undefined, this.getApiToken(credentials)),
    );
  }

  async getOrderCashbackTransaction(
    storeId: string,
    credentials: OrderCredentials,
  ): Promise<BonusesTransaction> {
    const url = this.getOrderUrl(storeId, credentials, `/loyalty/transactions/cashback`);

    return this.getResponse<BonusesTransaction>(
      await this.client.request('GET', url, undefined, this.getApiToken(credentials)),
    );
  }

  async checkPromotionsSync(
    storeId: string,
    credentials: OrderCredentials,
  ): Promise<CheckPromotionsSyncResponse> {
    const url = this.getOrderUrl(storeId, credentials, '/loyalty/promotions/check/sync');

    return this.getResponse<CheckPromotionsSyncResponse>(
      await this.client.request('POST', url, undefined, this.getApiToken(credentials)),
    );
  }

  async dispatchPromotionsChecker(storeId: string, credentials: OrderCredentials) {
    const url = this.getOrderUrl(storeId, credentials, `/loyalty/promotions/check`);

    return this.getResponse<{ dispatched: boolean }>(
      await this.client.request('POST', url, undefined, this.getApiToken(credentials)),
    ).dispatched;
  }

  async getOrderPromotionRewards(
    storeId: string,
    credentials: OrderCredentials,
  ): Promise<OrderPromotionReward> {
    const url = this.getOrderUrl(storeId, credentials, `/loyalty/promotions/rewards`);

    return this.getResponse<OrderPromotionReward>(
      await this.client.request('GET', url, undefined, this.getApiToken(credentials)),
    );
  }

  async getCloudpaymentsReceipt(
    storeId: string,
    credentials: OrderCredentials,
    transactionId: string,
  ): Promise<CloudpaymentsTransactionReceipt> {
    const url = this.getOrderUrl(storeId, credentials, `/payments/${encodeURIComponent(transactionId)}/receipt`);

    return this.getResponse<CloudpaymentsTransactionReceipt>(
      await this.client.request('GET', url, undefined, this.getApiToken(credentials)),
    );
  }

  async getOnlinePaymentRedirect(
    storeId: string,
    credentials: OrderCredentials,
    transactionId: string,
    request?: OnlinePaymentRedirectRequest,
  ): Promise<OnlinePaymentRedirect | null> {
    const url = this.getOrderUrl(storeId, credentials, `/payments/${encodeURIComponent(transactionId)}/redirect`);

    return this.getResponse<OnlinePaymentRedirect | null>(
      await this.client.request('POST', url, request, this.getApiToken(credentials)),
    );
  }

  async retryOnlinePayment(
    storeId: string,
    credentials: OrderCredentials,
    request?: OnlinePaymentRedirectRequest,
  ): Promise<RetryOnlinePaymentResult | null> {
    const url = this.getOrderUrl(storeId, credentials, `/checkout/payments/retry`);

    return this.getResponse<RetryOnlinePaymentResult | null>(
      await this.client.request('POST', url, request, this.getApiToken(credentials)),
    );
  }

  async getSbpMembers(
    storeId: string,
    credentials: OrderCredentials,
    transactionId: string,
    request?: ListSbpMembersRequest,
  ): Promise<SbpMember[]> {
    const url = this.getOrderUrl(
      storeId,
      credentials,
      `/payments/${encodeURIComponent(transactionId)}/sbp/members`,
      request,
    );

    return this.getResponse<SbpMember[]>(
      await this.client.request('GET', url, undefined, this.getApiToken(credentials)),
    );
  }

  async recordSbpMemberUsage(
    storeId: string,
    credentials: OrderCredentials,
    transactionId: string,
    request: RecordSbpMemberUsageRequest,
  ): Promise<boolean> {
    const url = this.getOrderUrl(
      storeId,
      credentials,
      `/payments/${encodeURIComponent(transactionId)}/sbp/members/usage`,
    );

    await this.client.request('POST', url, request, this.getApiToken(credentials));

    return true;
  }
}
