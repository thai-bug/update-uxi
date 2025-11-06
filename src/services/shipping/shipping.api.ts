import httpClient from "@/client/httpClient";

export const getShippingStatusHistories = async (
  code: string,
  queries?: any
) => {
  const response = await httpClient.get(
    `/api/v1/shipping-orders/${code}/status-histories`,
    { params: queries }
  );

  return response?.data;
};

export const getCargoCouriers = async () => {
  const response = await httpClient.get("/api/v1/shipping-cargoes/couriers");

  return response.data;
};

export const getShippingRates = async (options?: any) => {
  const response = await httpClient.get(`/api/v1/shipping-rates`, {
    params: options,
  });

  return response?.data;
};

export const getShippingRate = async (code: string, options?: any) => {
  const response = await httpClient.get(`/api/v1/shipping-rates/${code}`, {
    params: options,
  });

  return response?.data;
};

export const getShippingZones = async (options?: any) => {
  const response = await httpClient.get(`/api/v1/shipping-zones`, {
    params: options,
  });

  return response?.data;
};

export const createShippingZone = async (data: {
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.post(
    `/api/v1/shipping-zones`,
    data.payload,
    {
      params: data.options,
    }
  );

  return response.data;
};

export const createShippingRate = async (data: {
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.post(
    `/api/v1/shipping-rates`,
    data.payload,
    {
      params: data.options,
    }
  );

  return response.data;
};

export const getShippingCouriers = async (options?: any) => {
  const response = await httpClient.get(`/api/v1/shipping-couriers`, {
    params: options,
  });

  return response?.data;
};

export const getShippingCourierPickupSlots = async (courierId: string) => {
  const response = await httpClient.get(
    `/api/v1/shipping-couriers/${courierId}/pickup-slots`
  );

  return response?.data;
};

export const getQuoteShippingFees = async (data?: {
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.post(
    `/api/v1/shipping-rates/quote-fees`,
    data?.payload,
    {
      params: data?.options,
    }
  );

  return response?.data;
};

export const getShippingHSCodes = async () => {
  const response = await httpClient.get(`/api/v1/shipping-rates/hs-codes`);

  return response?.data;
};

export const createLabelShipment = async (data: {
  code?: string;
  options?: any;
}) => {
  const response = await httpClient.post(
    `/api/v1/shipping-labels/shipments`,
    {
      code: data.code,
    },
    {
      params: data?.options,
    }
  );

  return response?.data;
};

export const getShippingLabels = async (options?: any) => {
  const response = await httpClient.get(`/api/v1/shipping-labels`, {
    params: options,
  });

  return response?.data;
};

export const createShippingLabel = async (payload: {
  data: any;
  options?: any;
}) => {
  const response = await httpClient.post(
    "/api/v1/shipping-labels",
    payload.data,
    {
      params: payload?.options,
    }
  );

  return response.data;
};

export const getShippingLabel = async (code: string, options?: any) => {
  const response = await httpClient.get(`/api/v1/shipping-labels/${code}`, {
    params: options,
  });

  return response?.data;
};
