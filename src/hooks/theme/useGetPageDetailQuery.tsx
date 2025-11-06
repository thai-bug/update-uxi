import { getPageDetail } from "@/services/sdui/template.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetPageDetailQuery = (
  code: string,
  queries?: any,
  props?: Props
) => {
  const data = useQuery({
    ...props,
    queryKey: ["page-detail", code, queries],
    queryFn: () => getPageDetail(code, { ...queries }),
  });

  return data;
};
