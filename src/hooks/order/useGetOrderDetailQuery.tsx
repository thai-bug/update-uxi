import { getOrderDetail } from "@/services/order/order.api";
import { IOrder } from "@/services/order/order.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<IOrder>>;

export const useGetOrderDetailQuery = (
  code: string,
  queries?: any,
  props?: Props
) => {
  const data = useQuery<IOrder>({
    ...props,
    queryKey: ["shippingOrderDetail", code, queries],
    queryFn: () => getOrderDetail(code, queries),
  });

  return { ...data };
};
