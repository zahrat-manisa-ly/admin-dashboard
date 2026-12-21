import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type {
  AccountListKpis,
  CustomerListKpis,
  CustomerListResponse,
  ListCustomersParams,
  Page,
  User,
} from "@/lib/api/types/users";

//--------customer-list----//
/** Unified list response: KPIs may come nested under `kpis` or at the top level. */
type AccountListResponse = Page<User> & AccountListKpis & { kpis?: CustomerListKpis & AccountListKpis };

export const customersApi = {
  async list(params: ListCustomersParams, signal?: AbortSignal): Promise<CustomerListResponse> {
    const search = params.search?.trim();
    const { kpis, total_customers, ...page } = (
      await apiClient.get<AccountListResponse>(endpoints.usersV1.list, {
        params: {
          account_type: "customer",
          page: params.page,
          size: params.size,
          ...(search ? { search } : {}),
        },
        signal,
      })
    ).data;

    return {
      items: page.items,
      total: page.total,
      page: page.page,
      size: page.size,
      pages: page.pages,
      kpis: { ...kpis, total_customers: kpis?.total_customers ?? total_customers },
    };
  },
  async get(id: string, signal?: AbortSignal): Promise<User> {
    return (await apiClient.get<User>(endpoints.usersV1.customer(id), { signal })).data;
  },
};
//-------end-customer-list----//
