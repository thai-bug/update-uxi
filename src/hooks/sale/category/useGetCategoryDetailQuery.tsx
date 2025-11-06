import { getCategory } from "@/services/sale/category/category.api";
import { ICategory } from "@/services/sale/category/category.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<ICategory>>;

export const useGetCategoryDetailQuery = (
  id: string,
  queries?: any,
  props?: Props
) => {
  const data = useQuery({
    ...props,
    queryKey: ["categories", id, queries],
    queryFn: () => getCategory(id, queries),
  });

  return data;
};
