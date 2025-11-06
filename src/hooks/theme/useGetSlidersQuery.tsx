import { getSliders } from "@/services/sdui/slider.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetSlidersQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["sliders", queries],
    queryFn: () => getSliders(queries),
  });
};
