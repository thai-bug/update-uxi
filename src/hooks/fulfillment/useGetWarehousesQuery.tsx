import { getWarehouses } from "@/services/fulfillment/ffm.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetWarehousesQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["warehouses"],
    queryFn: () => getWarehouses(queries?.country),
  });
};
