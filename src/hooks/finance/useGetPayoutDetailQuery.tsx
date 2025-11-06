import { getPayout } from "@/services/finance/payout/payout.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetPayoutDetailQuery = (
  code: string,
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["get-payout", code, queries],
    queryFn: () => getPayout(code, queries),
  });
};
