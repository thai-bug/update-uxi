import { quoteOrderFees } from "@/services/order/order.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useQuoteOrderFees = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["quote-order-fees", queries],
    queryFn: () => quoteOrderFees(queries),
  });
};
