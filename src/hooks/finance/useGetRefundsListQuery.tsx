import { getRefunds } from "@/services/finance/refund/refund.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetRefundsListQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["refunds-list", queries],
    queryFn: () => getRefunds(queries),
  });
};
