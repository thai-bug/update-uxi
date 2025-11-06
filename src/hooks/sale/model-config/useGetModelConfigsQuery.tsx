import { getModelConfigs } from "@/services/sale/model-config/model-config.api";
import { IModelConfig } from "@/services/sale/model-config/model-config.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: IModelConfig[]; total: number }>>;

export const useGetModelConfigsQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["model-configs", queries],
    queryFn: () => getModelConfigs(queries),
  });
};
