import { getModels } from "@/services/sale/model/model.api";
import { IModel } from "@/services/sale/model/model.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: IModel[]; total: number }>>;

export const useGetModelsQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["models", queries],
    queryFn: () => getModels(queries),
  });
};
