import { getExchangeRates } from "@/services/finance/payout/payout.api";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetExchangeRatesQuery = (currency: string, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["exchange-rates", currency],
    queryFn: () => getExchangeRates(currency),
  });
};
