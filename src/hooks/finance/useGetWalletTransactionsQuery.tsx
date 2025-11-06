import { getWalletTransactions } from "@/services/finance/wallet/wallet.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetWalletTransactionsQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["wallet-transactions", queries],
    queryFn: () => getWalletTransactions(queries),
  });
};
