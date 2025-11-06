import httpClient from "@/client/httpClient";

export const getPromotionCodes = async (payload: any) => {
  const response = await httpClient.get("/api/v1/discount-promotion-codes", {
    params: payload,
  });

  return response.data;
};

export const createPromotionCode = async (data: {
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.post(
    "/api/v1/discount-promotion-codes",
    data.payload,
    {
      params: data?.options,
    }
  );

  return response.data;
};
