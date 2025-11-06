import httpClient from "@/client/httpClient";

export const getBankTransferTransactions = async (payload: any) => {
  const response = await httpClient.get("/api/v1/bank-transfer", {
    params: payload,
  });

  return response.data;
};

export const confirm = async (data: {
  payload: { code: string; itemsString: string };
  options?: any;
}) => {
  const response = await httpClient.post(
    `/api/v1/bank-transfer/confirm`,
    data.payload,
    {
      params: data.options,
    }
  );

  return response.data;
};
