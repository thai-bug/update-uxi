import { getCategoryTree } from "@/services/sale/category/category.api";
import { ICategory } from "@/services/sale/category/category.type";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

export const useGetCategoryTreeQuery = (queries?: any, props?: any) => {
  return useQuery<{ data: Partial<ICategory>[] }>({
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 30,
    ...props,
    queryKey: ["category-tree", queries],
    queryFn: () => getCategoryTree(queries),
    onError: (err: any) => {
      toast.error("Failed to load category tree");
      props?.onError?.(err);
    },
  });
};
