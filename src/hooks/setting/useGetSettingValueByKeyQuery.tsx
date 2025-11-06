import { getSettingValueByKey } from "@/services/setting";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<any>>;

export const useGetSettingValueByKeyQuery = (key: string, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["setting", key],
    queryFn: () => getSettingValueByKey(key),
  });
};
