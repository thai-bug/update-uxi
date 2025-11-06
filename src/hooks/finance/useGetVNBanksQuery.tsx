import { getVNBanks } from "@/services/finance/bank-account/bank-account.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetVNBanksQuery = (props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["vn-banks"],
    queryFn: getVNBanks,
  });
};
