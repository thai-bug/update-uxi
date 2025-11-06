import { getPromotionCodes } from "@/services/discount/promotion-code/promotion-code.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetPromotionCodesQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["promotion-codes", queries],
    queryFn: () => getPromotionCodes(queries),
  });
};
