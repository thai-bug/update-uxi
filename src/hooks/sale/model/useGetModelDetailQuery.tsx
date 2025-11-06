import { getModel } from "@/services/sale/model/model.api";
import { IModel } from "@/services/sale/model/model.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<IModel>>;

export const useGetModelDetailQuery = (
  id: string,
  queries?: any,
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["model-detail", id, queries],
    queryFn: () => getModel({ id, queries }),
  });
};
