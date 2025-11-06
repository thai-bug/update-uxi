import { getPromotionUsages } from "@/services/discount/promotion/promotion.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetPromotionUsagesQuery = (
  promotionCode: string,
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["promotion-usages", promotionCode, queries],
    queryFn: () => getPromotionUsages(promotionCode, queries),
  });
};
