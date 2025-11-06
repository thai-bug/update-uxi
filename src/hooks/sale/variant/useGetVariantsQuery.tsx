import { getVariants } from "@/services/sale/variant/variant.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetVariantsQuery = (queries?: any, props?: Props) => {
  const data = useQuery<{ data: any[]; total: number }>({
    ...props,
    queryKey: ["variants", queries],
    queryFn: () => getVariants(queries),
  });

  return data;
};
