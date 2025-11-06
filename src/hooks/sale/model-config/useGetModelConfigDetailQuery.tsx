import { getModelConfig } from "@/services/sale/model-config/model-config.api";
import { IModelConfig } from "@/services/sale/model-config/model-config.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<IModelConfig>>;

export const useGetModelConfigDetailQuery = (
  id: string,
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["model-config-detail", id, queries],
    queryFn: () => getModelConfig({ id, queries }),
  });
};
