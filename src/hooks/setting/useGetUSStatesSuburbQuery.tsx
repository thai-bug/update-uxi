import { getUSStatesSuburbs } from "@/services/setting";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ states: any[]; suburbs: any[] }>>;

export const useGetUSStatesSuburbQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["getUSStatesSuburb", queries],
    queryFn: () => getUSStatesSuburbs(queries?.postCode),
  });
};
