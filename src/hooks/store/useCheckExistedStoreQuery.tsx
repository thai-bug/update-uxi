import { checkExistedStore } from "@/services/store/store.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useCheckExistedStoreQuery = (
  storeManifest?: any,
  props?: Props
) => {
  const data = useQuery<any>({
    ...props,
    queryKey: ["existed-store", storeManifest],
    queryFn: () => checkExistedStore(storeManifest),
  });

  return data;
};
