import { getBankAccounts } from "@/services/finance/bank-account/bank-account.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetBankAccountsListQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["get-bank-accounts", queries],
    queryFn: () => getBankAccounts(queries),
  });
};
