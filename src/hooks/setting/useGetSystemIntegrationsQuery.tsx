import { getSystemIntegrations } from "@/services/setting";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetSystemIntegrationsQuery = (props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["system-integrations"],
    queryFn: getSystemIntegrations,
  });
};
