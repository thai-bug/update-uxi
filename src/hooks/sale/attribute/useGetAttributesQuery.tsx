import { getAttributes } from "@/services/sale/attribute/attribute.api";
import { IAttribute } from "@/services/sale/attribute/attribute.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: IAttribute[]; total: number }>>;

export const useGetAttributesQuery = (queries?: any, props?: Props) => {
  const data = useQuery({
    ...props,
    queryKey: ["attributes", queries],
    queryFn: () => getAttributes(queries),
  });

  return data;
};
