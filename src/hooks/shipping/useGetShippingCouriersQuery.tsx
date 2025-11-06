import { getShippingCouriers } from "@/services/shipping/shipping.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetShippingCouriersQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["shipping-couriers", queries],
    queryFn: () => getShippingCouriers(queries),
  });
};
