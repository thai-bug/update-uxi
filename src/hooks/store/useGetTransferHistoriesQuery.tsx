import { getTransferHistories } from "@/services/store/store.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetTransferHistoriesQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["transactions", queries],
    queryFn: () => getTransferHistories(queries),
  });
};
