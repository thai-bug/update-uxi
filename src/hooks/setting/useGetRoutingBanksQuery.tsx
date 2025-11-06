import { getRoutingBanks } from "@/services/setting";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetRoutingBanksQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["routing-banks", queries],
    queryFn: () => getRoutingBanks(queries),
  });
};
