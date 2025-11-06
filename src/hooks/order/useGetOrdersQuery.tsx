import { getOrders } from "@/services/order/order.api";
import { IOrder } from "@/services/order/order.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: IOrder[]; total: number }>>;

export const useGetOrdersQuery = (queries?: any, props?: Props) => {
  const data = useQuery({
    ...props,
    queryKey: ["orders", queries],
    queryFn: () => getOrders(queries),
  });

  return data;
};
