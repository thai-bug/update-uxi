import { getMonmiCatalogs } from "@/services/monmi-pod/monmi-pod.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any[]>>;

export const useGetMonmiCatalogsQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["mon-mi-pod-catalogs", queries],
    queryFn: () => getMonmiCatalogs(queries),
  });
};
