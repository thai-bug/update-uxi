import { getBalanceHistories } from "@/services/finance/balance/balance.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetBalanceHistoriesQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["balance-histories", queries],
    queryFn: () => getBalanceHistories(queries),
  });
};
