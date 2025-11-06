import { getOrderHistories } from "@/services/order/order.api";
import { IOrderHistory } from "@/services/order/order.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<IOrderHistory[]>>;

export const useGetOrderHistoriesQuery = (
  orderCode: string,
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["order-histories", orderCode, queries],
    queryFn: () => getOrderHistories(orderCode, queries),
  });
};
