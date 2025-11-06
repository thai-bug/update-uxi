import { getGeoCode } from "@/services/setting";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetGeoCodeQuery = (payload: any, props?: Props) => {
  const data = useQuery<any>({
    ...props,
    queryKey: ["geo-code", payload],
    queryFn: () => getGeoCode(payload),
  });

  return data;
};
