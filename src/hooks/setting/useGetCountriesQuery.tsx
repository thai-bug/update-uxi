import { getCountries } from "@/services/setting/setting.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetCountriesQuery = (props?: Props) => {
  const data = useQuery<any>({
    ...props,
    queryKey: ["countries"],
    queryFn: getCountries,
  });

  return data;
};
