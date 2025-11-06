import { getTemplateDetail } from "@/services/sdui/template.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetTemplateDetailQuery = (
  code: string,
  queries?: any,
  props?: Props
) => {
  const data = useQuery({
    ...props,
    queryKey: ["template-detail", queries, code],
    queryFn: () => getTemplateDetail(code, queries),
  });

  return data;
};
