import httpClient from "@/client/httpClient";

export const getInboundHistories = async (payload: any) => {
  const response = await httpClient.get("/api/v1/ffm/inbound-histories", {
    params: payload,
  });

  return response.data;
};
