import { getPromotions } from "@/services/discount/promotion/promotion.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetPromotionsListQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["promotions", queries],
    queryFn: () => getPromotions(queries),
  });
};
