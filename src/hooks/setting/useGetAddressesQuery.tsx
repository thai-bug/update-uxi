import { getAddresses } from "@/services/setting/setting.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

interface IQuery {
  address?: string;
  country?: string;
}

type Props = Partial<QueryType<any>>;

export const useGetAddressesQuery = (queries?: IQuery, props?: Props) => {
  return useQuery<any>({
    ...props,
    queryKey: ["addresses", queries],
    queryFn: () => getAddresses(queries),
  });
};
