import httpClient from "@/client/httpClient";

export const getCustomers = async (payload: any) => {
  const response = await httpClient.get("/api/v1/customers", {
    params: payload,
  });

  return response.data;
};

export const getCustomerDetail = async (id?: string) => {
  const response = await httpClient.get(`/api/v1/customers/${id}`);

  return response.data;
};

export const createCustomer = async (data: any) => {
  const response = await httpClient.post("/api/v1/customers", data);

  return response?.data;
};
