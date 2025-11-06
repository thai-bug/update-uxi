import { getStores } from "@/services/store/store.api";
import { IStore } from "@/services/store/store.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: IStore[]; total: number }>>;

export const useGetStoresQuery = (queries?: any, props?: Props) => {
  const data = useQuery<{ data: IStore[]; total: number }>({
    ...props,
    queryKey: ["stores", queries],
    queryFn: () => getStores(queries),
  });

  return data;
};
