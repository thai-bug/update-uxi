import { getWithdrawList } from "@/services/finance/withdraw/withdraw.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetWithdrawListQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["withdrawList", queries],
    queryFn: () => getWithdrawList(queries),
  });
};
