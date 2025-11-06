import { getStoreIntegrations } from "@/services/store/store.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any[]>>;

export const useGetStoreIntegrationsQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["store-integrations", queries],
    queryFn: () => getStoreIntegrations(queries),
  });
};
