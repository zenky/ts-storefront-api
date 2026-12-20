import { AbstractResource } from "../client/resource.ts";
import { InclusionRequest, ListRequest, PaginatedResponse, PaginationRequest } from "../client/types.ts";
import { DeliveryAddress } from "../addresses/types.ts";
import { BonusesTransaction, ListCustomerBonusesTransactionsRequest } from "../loyalty/types.ts";
import {
  Customer, CustomerLoyaltyProgress, CustomerPaymentMethod,
  CustomerSettings, DeliveryAddressRequest,
  ExchangeTokenRequest,
  FavoritedItem,
  PushCampaign, PushCampaignsCounters,
  RemoveCustomerProfileRequest, ResolverBonusesBalance,
  TokenExchangeResult,
  TrackPushCampaignsRequest,
  UpdateCustomerProfileRequest,
  UpdateCustomerSettingsRequest,
} from "./types.ts";

export class CustomersResource extends AbstractResource {
  async getProfile(storeId: string, request?: InclusionRequest, apiToken?: string): Promise<Customer> {
    const url = this.getStoreUrl(storeId, '/me', request);

    return this.getResponse<Customer>(await this.client.request('GET', url, null, apiToken));
  }

  async updateProfile(storeId: string, request: UpdateCustomerProfileRequest, apiToken?: string): Promise<Customer> {
    const url = this.getStoreUrl(storeId, '/me');

    return this.getResponse<Customer>(await this.client.request('PUT', url, request, apiToken));
  }

  async removeProfile(storeId: string, request: RemoveCustomerProfileRequest, apiToken?: string): Promise<boolean> {
    const url = this.getStoreUrl(storeId, '/me');

    await this.client.request('DELETE', url, request, apiToken);

    return true;
  }

  async getSettings(storeId: string, apiToken?: string): Promise<CustomerSettings> {
    const url = this.getStoreUrl(storeId, '/me/settings');

    return this.getResponse<CustomerSettings>(await this.client.request('GET', url, null, apiToken));
  }

  async updateSettings(storeId: string, request: UpdateCustomerSettingsRequest, apiToken?: string): Promise<CustomerSettings> {
    const url = this.getStoreUrl(storeId, '/me/settings');

    return this.getResponse<CustomerSettings>(await this.client.request('PUT', url, request, apiToken));
  }

  async getAddresses(storeId: string, request?: ListRequest, apiToken?: string): Promise<PaginatedResponse<DeliveryAddress>> {
    const url = this.getStoreUrl(storeId, '/me/addresses', request);

    return this.getPaginatedResponse<DeliveryAddress>(await this.client.request('GET', url, null, apiToken));
  }

  async createAddress(storeId: string, request: DeliveryAddressRequest, apiToken?: string): Promise<DeliveryAddress> {
    const url = this.getStoreUrl(storeId, '/me/addresses');

    return this.getResponse<DeliveryAddress>(await this.client.request('POST', url, request, apiToken));
  }

  async updateAddress(storeId: string, addressId: string, request: DeliveryAddressRequest, apiToken?: string): Promise<DeliveryAddress> {
    const url = this.getStoreUrl(storeId, `/me/addresses/${addressId}`);

    return this.getResponse<DeliveryAddress>(await this.client.request('PUT', url, request, apiToken));
  }

  async deleteAddress(storeId: string, addressId: string, apiToken?: string): Promise<boolean> {
    const url = this.getStoreUrl(storeId, `/me/addresses/${addressId}`);

    await this.client.request('DELETE', url, null, apiToken);

    return true;
  }

  async getPaymentMethods(storeId: string, request?: PaginationRequest, apiToken?: string): Promise<PaginatedResponse<CustomerPaymentMethod>> {
    const url = this.getStoreUrl(storeId, '/me/payment-methods', request);

    return this.getPaginatedResponse<CustomerPaymentMethod>(await this.client.request('GET', url, null, apiToken));
  }

  async deletePaymentMethod(storeId: string, paymentMethodId: string, apiToken?: string): Promise<boolean> {
    const url = this.getStoreUrl(storeId, `/me/payment-methods/${paymentMethodId}`);

    await this.client.request('DELETE', url, null, apiToken);

    return true;
  }

  async getBonusesTransactions(storeId: string, request?: ListCustomerBonusesTransactionsRequest, apiToken?: string): Promise<PaginatedResponse<BonusesTransaction>> {
    const url = this.getStoreUrl(storeId, '/me/loyalty/transactions', request);

    return this.getPaginatedResponse<BonusesTransaction>(await this.client.request('GET', url, null, apiToken));
  }

  async getBonusesBalance(storeId: string, apiToken?: string): Promise<ResolverBonusesBalance> {
    const url = this.getStoreUrl(storeId, '/me/loyalty/balance');

    return this.getResponse<ResolverBonusesBalance>(await this.client.request('GET', url, null, apiToken));
  }

  async getLoyaltyProgress(storeId: string, apiToken?: string): Promise<CustomerLoyaltyProgress | null> {
    const url = this.getStoreUrl(storeId, '/me/loyalty/progress');

    return this.getNullableResponse<CustomerLoyaltyProgress>(await this.client.request('GET', url, null, apiToken));
  }

  async getFavorites(storeId: string, apiToken?: string): Promise<FavoritedItem[]> {
    const url = this.getStoreUrl(storeId, '/me/favorites');

    return this.getResponse<FavoritedItem[]>(await this.client.request('GET', url, null, apiToken));
  }

  async revokeToken(storeId: string, apiToken?: string): Promise<boolean> {
    const url = this.getStoreUrl(storeId, '/me/logout');

    await this.client.request('POST', url, null, apiToken);

    return true;
  }

  async exchangeToken(storeId: string, request: ExchangeTokenRequest, apiToken?: string): Promise<TokenExchangeResult> {
    const url = this.getStoreUrl(storeId, '/me/tokens/exchange');

    return this.getResponse<TokenExchangeResult>(await this.client.request('POST', url, request, apiToken));
  }

  async getPushCampaigns(storeId: string, request?: PaginationRequest, apiToken?: string): Promise<PaginatedResponse<PushCampaign>> {
    const url = this.getStoreUrl(storeId, '/me/campaigns', request);

    return this.getPaginatedResponse<PushCampaign>(await this.client.request('GET', url, null, apiToken));
  }

  async getPushCampaignsCounters(storeId: string, apiToken?: string): Promise<PushCampaignsCounters> {
    const url = this.getStoreUrl(storeId, '/me/campaigns/count');

    return this.getResponse<PushCampaignsCounters>(await this.client.request('GET', url, null, apiToken));
  }

  async trackPushCampaigns(storeId: string, request?: TrackPushCampaignsRequest, apiToken?: string): Promise<boolean> {
    const url = this.getStoreUrl(storeId, '/me/campaigns/track');

    await this.client.request('POST', url, request ?? null, apiToken);

    return true;
  }
}
