import { getAustralianStatesSuburbs } from "@/services/setting";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ states: any[]; suburbs: any[] }>>;

export const useGetAustralianStatesSuburbQuery = (
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["getAustralianStatesSuburb", queries],
    queryFn: () => getAustralianStatesSuburbs(queries?.postCode),
  });
};
