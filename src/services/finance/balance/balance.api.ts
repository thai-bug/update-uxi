import httpClient from "@/client/httpClient";

export const getBalanceHistories = async (queries?: any) => {
  const response = await httpClient.get("/api/v1/balances/histories", {
    params: queries,
  });

  return response.data;
};

export const getCurrentBalance = async (queries?: any) => {
  const response = await httpClient.get("/api/v1/balances/balance", {
    params: queries,
  });

  return response.data;
};
