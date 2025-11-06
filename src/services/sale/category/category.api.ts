import httpClient from "@/client/httpClient";

export const getCategories = async (payload?: any) => {
  const response = await httpClient.get(`/api/v1/categories`, {
    params: payload,
  });

  return response.data;
};

export const getCategoryTree = async (payload?: any) => {
  const response = await httpClient.get(`/api/v1/categories/tree`, {
    params: payload,
  });

  return response.data;
};

export const createCategory = async (payload: any) => {
  const response = await httpClient.post(`/api/v1/categories`, payload);

  return response.data;
};

export const getCategory = async (id: string, queries?: any) => {
  const response = await httpClient.get(`/api/v1/categories/${id}`, {
    params: queries,
  });

  return response.data;
};

export const updateCategory = async (data: {
  id: string;
  payload: any;
  options: any;
}) => {
  const response = await httpClient.put(
    `/api/v1/categories/${data.id}`,
    data.payload,
    { params: data.options }
  );

  return response.data;
};
