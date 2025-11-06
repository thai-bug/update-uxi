import { getShippingHSCodes } from "@/services/shipping/shipping.api";
import { useQuery } from "@tanstack/react-query";

export const useGetShippingHSCodesQuery = () => {
  return useQuery({
    queryKey: ["shipping-hs-codes"],
    queryFn: getShippingHSCodes,
  });
};
