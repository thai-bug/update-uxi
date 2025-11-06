import { getPayOutMethodRequiredFields } from "@/services/finance/wallet/wallet.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetPayOutMethodRequiredFieldsQuery = (
  name: string,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["getPayOutMethodRequiredFields", name],
    queryFn: () => getPayOutMethodRequiredFields(name),
  });
};
