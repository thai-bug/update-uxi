import httpClient from "@/client/httpClient";

export const getMonmiCatalogs = async (payload?: any) => {
  const response = await httpClient.get(`/api/v1/monmi-pod/catalogs`, {
    params: payload,
  });

  return response.data;
};

export const getMonmiCatalogDetail = async (id: string) => {
  const response = await httpClient.get(`/api/v1/monmi-pod/catalogs/${id}`);

  return response.data;
};

export const getMonmiCatalogDetailProviderVariants = async (
  id: string,
  providerId: string
) => {
  const response = await httpClient.get(
    `/api/v1/monmi-pod/catalogs/${id}/providers/${providerId}/variants`
  );

  return response.data;
};

export const getMonmiCatalogDetailProviderShipping = async (
  id: string,
  providerId: string
) => {
  const response = await httpClient.get(
    `/api/v1/monmi-pod/catalogs/${id}/providers/${providerId}/shipping`
  );

  return response.data;
};

export const createMonmiCraftProduct = async (payload: any) => {
  const response = await httpClient.post(`/api/v1/monmi-pod/products`, payload);

  return response.data;
};

export const deleteMonmiCraftProduct = async (id: string) => {
  const response = await httpClient.delete(`/api/v1/monmi-pod/products/${id}`);

  return response.data;
};

export const uploadMonmiImage = async (data: any) => {
  const response = await httpClient.post("/api/v1/monmi-pod/images", data);

  return response.data;
};
