import httpClient from "@/client/httpClient";

export const createInboundRequest = async (payload: any) => {
  const response = await httpClient.post(
    "/api/v1/ffm/inbound-requests",
    payload
  );

  return response.data;
};

export const getInboundRequests = async (payload?: any) => {
  const response = await httpClient.get("/api/v1/ffm/inbound-requests", {
    params: payload,
  });

  return response.data;
};

export const getInboundRequestDetail = async (code?: string, options?: any) => {
  const response = await httpClient.get(
    `/api/v1/ffm/inbound-requests/${code}`,
    {
      params: options,
    }
  );

  return response.data;
};

export const updateInboundRequestDetail = async (payload: {
  code?: string;
  data: any;
  options?: any;
}) => {
  const response = await httpClient.put(
    `/api/v1/ffm/inbound-requests/${payload.code}`,
    payload.data,
    {
      params: payload.options,
    }
  );

  return response.data;
};

export const submitInboundRequest = async (payload: {
  code?: string;
  option?: any;
}) => {
  const response = await httpClient.post(
    `/api/v1/ffm/inbound-requests/submit`,
    { code: payload.code },
    {
      params: payload.option,
    }
  );

  return response.data;
};

export const createInboundRequestItem = async (payload: any) => {
  const { storeSlug, ...rest } = payload;

  const response = await httpClient.post(
    `/api/v1/ffm/inbound-requests/items`,
    rest,
    {
      params: { storeSlug },
    }
  );

  return response.data;
};

export const updateInboundRequestItem = async (payload: {
  id: string;
  data: {
    inboundRequestCode: string;
    expectedQuantity?: number;
    modelId?: string;
  };
  option: {
    storeSlug: string;
  };
}) => {
  const response = await httpClient.put(
    `/api/v1/ffm/inbound-requests/items/${payload.id}`,
    payload.data,
    {
      params: payload.option,
    }
  );

  return response.data;
};

export const removeInboundRequestItem = async (payload: {
  id: string;
  inboundRequestCode: string;
  storeSlug: string;
}) => {
  const response = await httpClient.delete(
    `/api/v1/ffm/inbound-requests/${payload.inboundRequestCode}/items/${payload.id}`,
    {
      params: {
        storeSlug: payload.storeSlug,
      },
    }
  );

  return response?.data;
};
