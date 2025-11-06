import { getMonmiCatalogDetail } from "@/services/monmi-pod/monmi-pod.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetMonmiCatalogDetailQuery = (id: string, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["mon-mi-pod-catalog-detail", id],
    queryFn: () => getMonmiCatalogDetail(id),
  });
};
