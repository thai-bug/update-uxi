import { getPayOutMethods } from "@/services/finance/wallet/wallet.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetPayOutMethodsQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["getPayOutMethods", queries],
    queryFn: () => getPayOutMethods(queries),
  });
};
