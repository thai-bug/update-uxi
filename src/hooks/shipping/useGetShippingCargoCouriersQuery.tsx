import { getCargoCouriers } from "@/services/shipping/shipping.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any[]>>;

export const useGetShippingCargoCouriersQuery = (props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["shipping-cargo-couriers"],
    queryFn: getCargoCouriers,
  });
};
