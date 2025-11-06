import { getStorageLabelHistories } from "@/services/fulfillment/storage-labels/storage-label.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetStorageLabelHistoriesQuery = (
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["storageLabelHistory", queries],
    queryFn: () => getStorageLabelHistories(queries),
  });
};
