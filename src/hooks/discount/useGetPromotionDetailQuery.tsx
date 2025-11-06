import { getPromotionDetail } from "@/services/discount/promotion/promotion.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetPromotionDetailQuery = (
  code: string,
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: [`promotion-${code}`, queries],
    queryFn: () => getPromotionDetail(code, queries),
  });
};
