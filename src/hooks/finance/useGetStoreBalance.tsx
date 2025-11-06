import { getStoreBalance } from "@/services/store/store.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetStoreBalance = (storeId: string, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["store-balances", storeId],
    queryFn: () => getStoreBalance(storeId),
  });
};
