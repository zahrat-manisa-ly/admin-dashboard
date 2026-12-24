import { queryOptions } from "@tanstack/react-query";

import { walletFeesApi } from "@/lib/api/services/wallet-fees";
import { walletFeeKeys } from "@/lib/query/keys";

//--------wallet-fees----//
export function walletFeesQueryOptions() {
  return queryOptions({
    queryKey: walletFeeKeys.list,
    queryFn: ({ signal }) => walletFeesApi.list(signal),
  });
}
//-------end-wallet-fees----//
