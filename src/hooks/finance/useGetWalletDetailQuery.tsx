import { getWallet } from "@/services/finance/wallet/wallet.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetWalletDetailQuery = (
  code: string,
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["wallets-detail", code, queries],
    queryFn: () => getWallet(code, queries),
  });
};
