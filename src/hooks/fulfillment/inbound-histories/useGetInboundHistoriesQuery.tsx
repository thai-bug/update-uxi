import { getInboundHistories } from "@/services/fulfillment/inbound-histories/inbound-histories.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any; total: number }>>;

export const useGetInboundHistoriesQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["inbound-histories", queries],
    queryFn: () => getInboundHistories(queries),
  });
};
