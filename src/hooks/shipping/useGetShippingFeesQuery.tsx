import { getQuoteShippingFees } from "@/services/shipping/shipping.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetShippingFeesQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["shipping-fees", queries],
    queryFn: () => getQuoteShippingFees(queries),
  });
};
