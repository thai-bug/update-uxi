import { getShippingRate } from "@/services/shipping/shipping.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetShippingRateDetailQuery = (
  code: string,
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["shipping-rate", code, queries],
    queryFn: () => getShippingRate(code, queries),
  });
};
