import { getBankTransferTransactions } from "@/services/finance/bank-transfer/bank-transfer.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetBankTransferTransactions = (
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["bankTransferTransactions", queries],
    queryFn: () => getBankTransferTransactions(queries),
  });
};
