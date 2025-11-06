import { getStorageLabels } from "@/services/fulfillment/storage-labels/storage-label.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any; total: number }>>;

export const useGetStorageLabelsQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["storage-labels", queries],
    queryFn: () => getStorageLabels(queries),
  });
};
