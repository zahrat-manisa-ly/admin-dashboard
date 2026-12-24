import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { FeeService, ServiceFee, UpdateServiceFeeRequest } from "@/lib/api/types/wallet-fees";

export const walletFeesApi = {
  //--------wallet-fees----//
  async list(signal?: AbortSignal): Promise<ServiceFee[]> {
    return (await apiClient.get<ServiceFee[]>(endpoints.adminWalletV1.fees, { signal })).data;
  },
  async update(service: FeeService, input: UpdateServiceFeeRequest): Promise<ServiceFee> {
    return (await apiClient.put<ServiceFee>(endpoints.adminWalletV1.fee(service), input)).data;
  },
  //-------end-wallet-fees----//
};
