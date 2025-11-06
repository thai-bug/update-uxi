import { getTemplateDomains } from "@/services/sdui/template.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetTemplateDomainsQuery = (
  code: string,
  queries?: any,
  props?: Props
) => {
  const data = useQuery({
    ...props,
    queryKey: ["template-domains", code, queries],
    queryFn: () => getTemplateDomains({ code, options: queries }),
  });

  return data;
};
