import { getProductOptions } from "@/services/sale/product/product.api";
import { IProductOption } from "@/services/sale/product/product.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: IProductOption[]; total: number }>>;

export const useGetProductOptionsQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["product-options", queries],
    queryFn: () => getProductOptions(queries),
  });
};
