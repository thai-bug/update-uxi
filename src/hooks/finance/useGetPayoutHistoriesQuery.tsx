import { getPayoutHistories } from "@/services/finance/payout/payout.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetPayoutHistoriesQuery = (
  code: string,
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["get-payout-histories", code, queries],
    queryFn: () => getPayoutHistories(code, queries),
  });
};
