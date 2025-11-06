import { getTemplatePages } from "@/services/sdui/template.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any[]>>;

export const useGetPagesListQuery = (queries?: any, props?: Props) => {
  const data = useQuery({
    ...props,
    queryKey: ["template-pages", queries],
    queryFn: () => getTemplatePages(queries),
  });

  return data;
};
