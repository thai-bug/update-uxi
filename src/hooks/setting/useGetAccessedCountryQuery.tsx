import { getAccessedCountry } from "@/services/setting";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetAccessedCountryQuery = (props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["accessed-country"],
    queryFn: getAccessedCountry,
  });
};
