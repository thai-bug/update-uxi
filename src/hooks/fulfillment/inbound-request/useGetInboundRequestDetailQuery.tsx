import { getInboundRequestDetail } from "@/services/fulfillment/inbound-requests/inbound-request.api";
import { IInboundRequest } from "@/services/fulfillment/inbound-requests/inbound-request.type";
import { QueryType } from "@/utils/type";
import { useQuery } from "@tanstack/react-query";

type Props = Partial<QueryType<IInboundRequest>>;

export const useGetInboundRequestDetailQuery = (
  payload: { code: string; storeSlug?: string },
  props?: Props
) => {
  return useQuery({
    ...props,
    queryKey: ["inbound-requests", payload.code, payload.storeSlug],
    queryFn: () =>
      getInboundRequestDetail(payload.code, {
        storeSlug: payload.storeSlug,
      }),
  });
};
