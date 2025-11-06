import { getInboundRequests } from "@/services/fulfillment/inbound-requests/inbound-request.api";
import { IInboundRequest } from "@/services/fulfillment/inbound-requests/inbound-request.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<{ data: IInboundRequest[]; total: number }>>;

export const useGetInboundRequestsQuery = (queries?: any, props?: Props) => {
  return useQuery({
    ...props,
    queryKey: ["inbound-requests", queries],
    queryFn: () => getInboundRequests(queries),
  });
};
