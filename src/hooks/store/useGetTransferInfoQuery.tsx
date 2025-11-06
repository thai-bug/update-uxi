import { getTransferInfo } from "@/services/store/store.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetTransferInfoQuery = (
  code: string,
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["transfer-info", code, queries],
    queryFn: () => getTransferInfo(code, queries),
  });
};
