import httpClient from "@/client/httpClient";

export const createWallet = async (data: any) => {
  const response = await httpClient.post(`/api/v1/wallets`, data);

  return response.data;
};

export const getWalletsList = async (queries?: any) => {
  const response = await httpClient.get(`/api/v1/wallets`, {
    params: queries,
  });

  return response.data;
};

export const getWalletFund = async (code: string, queries?: any) => {
  const response = await httpClient.get(`/api/v1/wallets/${code}/fund`, {
    params: queries,
  });

  return response.data;
};

export const getWallet = async (code: string, queries?: any) => {
  const response = await httpClient.get(`/api/v1/wallets/${code}`, {
    params: queries,
  });

  return response.data;
};

export const getGlobalAccountTransactions = async (
  storeId?: string,
  options?: any
) => {
  const response = await httpClient.get(
    `/api/v1/wallets/${storeId}/transactions`,
    {
      params: options,
    }
  );

  return response.data;
};

export const getPayInMethods = async (queries?: any) => {
  const response = await httpClient.get(`/api/v1/wallets/pay-in-methods`, {
    params: queries,
  });

  return response.data;
};

export const getPayOutMethods = async (queries?: any) => {
  const response = await httpClient.get(`/api/v1/wallets/payout-methods`, {
    params: queries,
  });

  return response.data;
};

export const getPayOutMethodRequiredFields = async (name: string) => {
  const response = await httpClient.get(
    `/api/v1/wallets/payout-methods/${name}/required-fields`
  );

  return response.data;
};

export const createVirtualAccount = async (payload: {
  data: any;
  options?: any;
}) => {
  const response = await httpClient.post(
    `/api/v1/wallets/virtual-accounts`,
    {
      ...payload.data,
    },
    {
      params: payload.options,
    }
  );

  return response.data;
};

export const getWalletTransactions = async (queries?: any) => {
  const response = await httpClient.get(`/api/v1/wallets/transactions`, {
    params: queries,
  });

  return response.data;
};

export const createUnlockTransaction = async (data: {
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.post(
    `/api/v1/wallets/transactions/unlock`,
    data.payload,
    {
      params: data.options,
    }
  );

  return response.data;
};
