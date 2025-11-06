import { getWalletFund } from "@/services/finance/wallet/wallet.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetWalletFundQuery = (
  code: string,
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["wallets-fund", code, queries],
    queryFn: () => getWalletFund(code, queries),
  });
};
