import httpClient from "@/client/httpClient";

export const createRefund = async (data: { payload: any; options?: any }) => {
  const response = await httpClient.post(`/api/v1/refunds`, data.payload, {
    params: data?.options,
  });

  return response.data;
};

export const getRefunds = async (options: any) => {
  const response = await httpClient.get(`/api/v1/refunds`, {
    params: options,
  });

  return response.data;
};
