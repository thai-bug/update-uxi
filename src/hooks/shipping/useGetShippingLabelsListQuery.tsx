import { getShippingLabels } from "@/services/shipping/shipping.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetShippingLabelsListQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["shipping-labels", queries],
    queryFn: () => getShippingLabels(queries),
  });
};
