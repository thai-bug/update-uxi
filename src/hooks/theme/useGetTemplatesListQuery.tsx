import { getTemplates } from "@/services/sdui/template.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: any[]; total: number }>>;

export const useGetTemplatesListQuery = (queries?: any, props?: Props) => {
  const data = useQuery({
    ...props,
    queryKey: ["templates", queries],
    queryFn: () => getTemplates(queries),
  });

  return data;
};
