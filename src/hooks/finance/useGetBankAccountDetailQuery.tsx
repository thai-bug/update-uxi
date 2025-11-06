import { getBankAccountDetail } from "@/services/finance/bank-account/bank-account.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetBankAccountDetailQuery = (
  id: string,
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["get-bank-account", id, queries],
    queryFn: () => getBankAccountDetail(id, queries),
  });
};
