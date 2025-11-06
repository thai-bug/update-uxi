import { getCurrentBalance } from "@/services/finance/balance/balance.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetCurrentBalanceQuery = (storeId: string, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["currentBalance", storeId],
    queryFn: () =>
      getCurrentBalance({
        storeId,
      }),
  });
};
