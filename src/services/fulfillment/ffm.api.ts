import httpClient from "@/client/httpClient";

export const getWarehouses = async (country: string) => {
  const response = await httpClient.get(`/api/v1/ffm/warehouses`, {
    params: {
      country,
    },
  });

  return response?.data;
};
