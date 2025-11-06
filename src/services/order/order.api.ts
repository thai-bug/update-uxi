import httpClient from "@/client/httpClient";

export const getOrders = async (payload: any) => {
  const response = await httpClient.get("/api/v1/orders", {
    params: payload,
  });

  return response?.data;
};

export const getOrderDetail = async (code: string, queries?: any) => {
  const response = await httpClient.get(`/api/v1/orders/${code}`, {
    params: queries,
  });

  return response?.data;
};

export const createOrder = async (payload: { data: any }) => {
  const response = await httpClient.post("/api/v1/orders", payload.data);

  return response.data;
};

export const createOrderV2 = async (payload: { data: any }) => {
  const response = await httpClient.post("/api/v2/orders", payload.data);

  return response.data;
};

export const updateOrder = async (payload: {
  code: string;
  data: any;
  queries?: any;
}) => {
  const response = await httpClient.put(
    `/api/v1/orders/${payload.code}`,
    payload.data,
    {
      params: payload?.queries,
    }
  );

  return response.data;
};

export const getOrderHistories = async (code: string, queries?: any) => {
  const response = await httpClient.get(`/api/v1/orders/${code}/histories`, {
    params: queries,
  });

  return response.data;
};

export const confirmOrder = async (data: {
  orderCode: string;
  storeSlug: string;
}) => {
  const response = await httpClient.post(
    `/api/v1/orders/confirm`,
    {
      orderCode: data.orderCode,
    },
    {
      params: {
        storeSlug: data.storeSlug,
      },
    }
  );

  return response.data;
};

export const quoteOrderFees = async (data: any) => {
  const response = await httpClient.post(`/api/v1/orders/fees/quote`, data);

  return response.data;
};

export const createRetailOrderShipment = async (data: {
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.post(
    `/api/v1/orders/shipments`,
    data.payload,
    {
      params: data.options,
    }
  );

  return response.data;
};
