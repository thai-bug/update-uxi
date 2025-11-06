import { getTransactionDetail } from "@/services/transaction/transaction.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetTransactionDetailQuery = (
  id: string,
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["transaction-detail", id],
    queryFn: () => getTransactionDetail(id, queries),
  });
};
