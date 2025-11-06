import { getTransactions } from "@/services/transaction/transaction.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetTransactionsQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["transactions", queries],
    queryFn: () => getTransactions(queries),
  });
};
