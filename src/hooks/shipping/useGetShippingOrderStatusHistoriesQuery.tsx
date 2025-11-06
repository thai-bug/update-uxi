import { getShippingStatusHistories } from "@/services/shipping/shipping.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetShippingOrderStatusHistoriesQuery = (
  shippingCode: string,
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["historyStatuses", shippingCode, queries],
    queryFn: () => getShippingStatusHistories(shippingCode, queries),
  });
};
