import { getMonmiCatalogDetailProviderShipping } from "@/services/monmi-pod/monmi-pod.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetMonmiCatalogDetailProviderShippingQuery = (
  id: string,
  providerId: string,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["mon-mi-pod-catalog-detail-provider-shipping", id, providerId],
    queryFn: () => getMonmiCatalogDetailProviderShipping(id, providerId),
  });
};
