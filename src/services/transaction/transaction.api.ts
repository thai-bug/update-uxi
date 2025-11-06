import httpClient from "@/client/httpClient";

export const getTransactions = async (payload: any) => {
  const response = await httpClient.get("/api/v1/transactions", {
    params: payload,
  });

  return response.data;
};

export const getTransactionDetail = async (id: string, queries?: any) => {
  const response = await httpClient.get(`/api/v1/transactions/${id}`, {
    params: queries,
  });

  return response?.data;
};

export const createTransaction = async (payload: {
  data: any;
  storeId: string;
}) => {
  const response = await httpClient.post("/api/v1/transactions", payload.data, {
    params: {
      storeId: payload.storeId,
    },
  });

  return response?.data;
};

export const getTransactionPaymentLink = async (payload: {
  code: string;
  queries?: any;
}) => {
  const response = await httpClient.get(
    `/api/v1/transactions/${payload?.code}/payment-link`,
    {
      params: payload?.queries,
    }
  );

  return response?.data;
};
