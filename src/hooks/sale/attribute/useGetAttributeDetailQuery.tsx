import { IAttribute } from "@/services/sale/attribute/attribute.type";
import { getAttributeDetail } from "@/services/sale/attribute/attribute.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<Partial<IAttribute>>>;

export const useGetAttributeDetailQuery = (
  id: string,
  queries?: any,
  props?: Props
) => {
  const data = useQuery({
    ...props,
    queryKey: ["attribute", id],
    queryFn: () => getAttributeDetail(id, queries),
  });

  return data;
};
