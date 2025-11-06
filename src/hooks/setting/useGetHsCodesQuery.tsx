import { getHsCodes } from "@/services/setting";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetHsCodesQuery = (props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["hsCodes"],
    queryFn: getHsCodes,
  });
};
