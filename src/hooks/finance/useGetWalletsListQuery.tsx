import { getWalletsList } from "@/services/finance/wallet/wallet.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetWalletsListQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["wallets", queries],
    queryFn: () => getWalletsList(queries),
  });
};
