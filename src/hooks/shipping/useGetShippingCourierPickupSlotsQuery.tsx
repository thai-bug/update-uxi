import { getShippingCourierPickupSlots } from "@/services/shipping/shipping.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetShippingCourierPickupSlotsQuery = (
  courierId: string,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["shipping-couriers-pickup-slots", courierId],
    queryFn: () => getShippingCourierPickupSlots(courierId),
  });
};
