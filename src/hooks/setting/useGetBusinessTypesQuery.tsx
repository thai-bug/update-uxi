import { getBusinessTypes } from "@/services/setting/setting.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetBusinessTypesQuery = (props?: Props) => {
  const data = useQuery<any>({
    ...props,
    queryKey: ["businessTypes"],
    queryFn: () => getBusinessTypes(),
  });

  return data;
};
