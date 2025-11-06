import httpClient from "@/client/httpClient";

export const getStoreAccountLink = async (data: {
  storeId: string;
  returnURL: string;
  refreshURL: string;
}) => {
  const response = await httpClient.post(`/api/v1/kyc/account-link`, data);

  return response?.data;
};

export const getKYCRequirements = async (storeId: string) => {
  const response = await httpClient.get(`/api/v1/kyc/requirements/${storeId}`);

  return response?.data;
};
