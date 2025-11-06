import httpClient from "@/client/httpClient";

export const getStores = async (payload: any) => {
  const response = await httpClient.get("/api/v1/stores", {
    params: payload,
  });

  return response.data;
};

export const getStore = async (slug: string) => {
  const response = await httpClient.get(`/api/v1/stores/${slug}`);
  return response.data;
};

export const getStoreIntegrations = async (payload: any) => {
  const response = await httpClient.get("/api/v1/stores/integrations", {
    params: payload,
  });

  return response.data;
};

export const createStore = async (data: any) => {
  const response = await httpClient.post("/api/v1/stores", data);

  return response?.data;
};

export const checkExistedStore = async (payload: any) => {
  const response = await httpClient.post(`/api/v1/stores/existed`, payload);

  return response.data;
};

export const integrateStore = async (payload: any) => {
  const response = await httpClient.post(
    `/api/v1/stores/integrations`,
    payload
  );

  return response.data;
};

export const removeIntegration = async (payload: {
  integrationId?: string;
}) => {
  const response = await httpClient.delete(
    `/api/v1/stores/integrations/${payload.integrationId}`
  );

  return response.data;
};

export const getAPIKeys = async (payload: any) => {
  const response = await httpClient.get("/api/v1/stores/api-keys", {
    params: payload,
  });

  return response.data;
};

export const createAPIKey = async (payload: any) => {
  const response = await httpClient.post("/api/v1/stores/api-keys", payload);

  return response.data;
};

export const removeAPIKey = async (payload: {
  id: string;
  storeSlug: string;
}) => {
  const response = await httpClient.delete(
    `/api/v1/stores/api-keys/${payload.id}`,
    {
      params: {
        storeSlug: payload.storeSlug,
      },
    }
  );

  return response.data;
};

export const getTransfers = async (payload: any) => {
  const response = await httpClient.get("/api/v1/stores/transfers", {
    params: payload,
  });

  return response.data;
};

export const getTransferInfo = async (code: string, queries?: any) => {
  const response = await httpClient.get(
    `/api/v1/stores/transfer/${code}/info`,
    {
      params: queries,
    }
  );

  return response.data;
};

export const createTransfer = async (payload: any) => {
  const response = await httpClient.post(
    "/api/v1/stores/transfers",
    payload.data,
    {
      params: {
        storeId: payload.storeId,
        storeSlug: payload.storeSlug,
      },
    }
  );

  return response.data;
};

export const getTransferHistories = async (payload: any) => {
  const response = await httpClient.get("/api/v1/stores/transfer/histories", {
    params: payload,
  });

  return response.data;
};

export const createBankTransferTransaction = async (payload: {
  data: any;
  storeId: string;
}) => {
  const response = await httpClient.post(
    "/api/v1/stores/transfer/transactions",
    payload.data,
    {
      params: {
        storeId: payload.storeId,
      },
    }
  );

  return response?.data;
};

export const submitBusinessProfile = async (payload: any) => {
  const response = await httpClient.post(
    `/api/v1/stores/business-profile`,
    payload
  );

  return response?.data;
};

export const sendOTP = async (payload: any) => {
  const response = await httpClient.get(`/api/v1/stores/otp`, {
    params: payload,
  });

  return response?.data;
};

export const getVerificationSession = async (payload: any) => {
  const response = await httpClient.get(
    `/api/v1/stores/verification-sessions`,
    {
      params: payload,
    }
  );

  return response?.data;
};

export const updatePaymentMethods = async (data: {
  storeId: string;
  payload: any;
}) => {
  const response = await httpClient.put(
    `/api/v1/stores/${data.storeId}/payment-methods`,
    data.payload
  );

  return response?.data;
};

export const updateExcludedCouriers = async (data: {
  storeId: string;
  payload: any;
}) => {
  const response = await httpClient.put(
    `/api/v1/stores/${data.storeId}/excluded-couriers`,
    data.payload
  );

  return response?.data;
};

export const updateKYCProfile = async (data: {
  storeId: string;
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.put(
    `/api/v1/stores/${data.storeId}/kyc`,
    data.payload,
    {
      params: data?.options,
    }
  );

  return response?.data;
};

export const getStoreBalance = async (storeId: string) => {
  const response = await httpClient.get(`/api/v1/stores/${storeId}/balance`);

  return response?.data;
};

export const updateStore = async (data: { storeId: string; payload: any }) => {
  const response = await httpClient.patch(
    `/api/v1/stores/${data.storeId}`,
    data.payload
  );

  return response?.data;
};

export const getEBayAuthURL = async (data: { storeId: string }) => {
  const response = await httpClient.get(
    `/api/v1/stores/${data.storeId}/integrations/e-bay/auth-url`
  );

  return response?.data;
};
