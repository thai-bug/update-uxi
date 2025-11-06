import httpClient from "@/client/httpClient";

export const createPromotion = async (data: {
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.post(
    "/api/v1/discount-promotions",
    data.payload,
    {
      params: data?.options,
    }
  );

  return response.data;
};

export const getPromotions = async (options: any) => {
  const response = await httpClient.get("/api/v1/discount-promotions", {
    params: options,
  });

  return response.data;
};

export const getPromotionDetail = async (code: string, options?: any) => {
  const response = await httpClient.get(`/api/v1/discount-promotions/${code}`, {
    params: options,
  });

  return response.data;
};

export const getPromotionUsages = async (code: string, options?: any) => {
  const response = await httpClient.get(
    `/api/v1/discount-promotions/${code}/usages`,
    {
      params: options,
    }
  );

  return response.data;
};
