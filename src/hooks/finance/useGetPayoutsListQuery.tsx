import { getPayouts } from "@/services/finance/payout/payout.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetPayoutsListQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["get-payouts", queries],
    queryFn: () => getPayouts(queries),
  });
};
