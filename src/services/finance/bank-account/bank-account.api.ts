import httpClient from "@/client/httpClient";

export const createBankAccount = async (payload: {
  data: any;
  storeId: string;
}) => {
  const response = await httpClient.post(
    `/api/v1/bank-accounts`,
    payload.data,
    {
      params: {
        storeId: payload.storeId,
      },
    }
  );

  return response?.data;
};

export const getBankAccounts = async (options: any) => {
  const response = await httpClient.get(`/api/v1/bank-accounts`, {
    params: options,
  });

  return response?.data;
};

export const getBankAccountDetail = async (code: string, options: any) => {
  const response = await httpClient.get(`/api/v1/bank-accounts/${code}`, {
    params: options,
  });

  return response?.data;
};

export const getVNBanks = async () => {
  const response = await httpClient.get("https://api.vietqr.io/v2/banks");

  return response?.data?.data || [];
};
