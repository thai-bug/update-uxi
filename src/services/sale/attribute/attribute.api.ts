import httpClient from "@/client/httpClient";
import { IAttribute } from "./attribute.type";

export const createAttribute = async (data?: any) => {
  const response = await httpClient.post("/api/v1/attributes", data);

  return response?.data;
};

export const getAttributes = async (options?: any) => {
  const response = await httpClient.get("/api/v1/attributes", {
    params: options,
  });

  return response.data;
};

export const getAttributeDetail = async (id?: string, queries?: any) => {
  const response = await httpClient.get(`/api/v1/attributes/${id}`, {
    params: queries,
  });

  return response.data;
};

export const updateAttribute = async (payload: {
  id?: string;
  data?: Partial<IAttribute>;
  storeId?: string;
}) => {
  const response = await httpClient.put(
    `/api/v1/attributes/${payload.id}`,
    {
      ...payload.data,
    },
    {
      params: {
        storeId: payload.storeId,
      },
    }
  );

  return response?.data;
};
