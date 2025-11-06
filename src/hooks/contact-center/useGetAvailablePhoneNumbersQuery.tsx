import { getAvailablePhoneNumbers } from "@/services/contact-center/contact-center.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetAvailablePhoneNumbersQuery = (
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["availablePhoneNumbers"],
    queryFn: () => getAvailablePhoneNumbers(queries),
  });
};
