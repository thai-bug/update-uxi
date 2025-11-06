import httpClient from "@/client/httpClient";

export const getCountries = async () => {
  const response = await httpClient.get("/api/v1/settings/countries");

  return response.data;
};

export const getBusinessTypes = async () => {
  const response = await httpClient.get("/api/v1/settings/business-types");

  return response.data;
};

export const getSystemIntegrations = async () => {
  const response = await httpClient.get("/api/v1/settings/integrations");

  return response.data;
};

export const getHsCodes = async () => {
  const response = await httpClient.get(`/api/v1/shipping-setting/hs-codes`);

  return response?.data;
};

export const getAustralianStatesSuburbs = async (postcode?: string) => {
  const response = await httpClient.get(
    `https://api.easyship.com/api/v1/countries/14/postal_codes/${postcode}`
  );

  return response?.data;
};

export const getUSStatesSuburbs = async (postcode?: string) => {
  const response = await httpClient.get(
    `https://api.easyship.com/api/v1/countries/234/postal_codes/${postcode}`
  );

  return response?.data;
};

export const getAddresses = async (data?: any) => {
  const response = await httpClient.get(`/api/v1/settings/addresses`, {
    params: data,
  });

  return response?.data;
};

export const getGeoCode = async (data?: any) => {
  const response = await httpClient.post(`/api/v1/settings/geo-code`, data);

  return response?.data;
};

export const getAccessedCountry = async () => {
  const response = await httpClient.get(`/api/v1/settings/accessed-country`);

  return response?.data;
};

export const createVA = async (data: any) => {
  const response = await httpClient.post(`/api/v1/settings/va`, data);

  return response?.data;
};

export const createPayId = async (data: any) => {
  const response = await httpClient.post(`/api/v1/settings/pay-id`, data);

  return response?.data;
};

export const getRoutingBanks = async (data: any) => {
  const response = await httpClient.get(`/api/v1/settings/routing-banks`, {
    params: data,
  });

  return response?.data;
};

export const getSettingValueByKey = async (key: string) => {
  const response = await httpClient.get(`/api/v1/settings/${key}`);

  return response?.data;
};
