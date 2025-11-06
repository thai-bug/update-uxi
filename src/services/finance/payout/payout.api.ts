import httpClient from "@/client/httpClient";

export const getPayouts = async (options?: any) => {
  const response = await httpClient.get(`/api/v1/payouts`, {
    params: options,
  });

  return response?.data;
};

export const createPayout = async (data: { payload: any; options?: any }) => {
  const response = await httpClient.post("/api/v1/payouts", data.payload, {
    params: data.options,
  });

  return response.data;
};

export const getPayout = async (code: string, queries?: any) => {
  const response = await httpClient.get(`/api/v1/payouts/${code}`, {
    params: queries,
  });

  return response?.data;
};

export const getPayoutHistories = async (code: string, queries?: any) => {
  const response = await httpClient.get(`/api/v1/payouts/${code}/histories`, {
    params: queries,
  });

  return response?.data;
};

export const getExchangeRates = async (currency: string) => {
  const response = await httpClient.get(
    `/api/v1/payouts/exchange-rates/${currency}`
  );

  return response?.data;
};
