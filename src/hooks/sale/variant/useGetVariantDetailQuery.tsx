import { getVariantDetail } from "@/services/sale/variant/variant.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetVariantDetailQuery = (
  id: string,
  queries?: any,
  props?: Props
) => {
  const data = useQuery({
    ...props,
    queryKey: ["variant", id],
    queryFn: () => getVariantDetail(id, queries),
  });

  return data;
};
