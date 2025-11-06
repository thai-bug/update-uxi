import httpClient from "@/client/httpClient";
import { IModelConfig } from "./model-config.type";

export const createModelConfig = async (payload: {
  data?: Partial<IModelConfig>;
  storeId?: string;
}) => {
  const response = await httpClient.post(
    `/api/v1/product-model-configs`,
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

export const getModelConfigs = async (options?: any) => {
  const response = await httpClient.get(`/api/v1/product-model-configs`, {
    params: options,
  });

  return response?.data;
};

export const getModelConfig = async (payload?: {
  id?: string;
  queries?: any;
}) => {
  const response = await httpClient.get(
    `/api/v1/product-model-configs/${payload?.id}`,
    {
      params: payload?.queries,
    }
  );

  return response?.data;
};
export const updateModelConfig = async (payload: {
  id?: string;
  data?: Partial<IModelConfig>;
  storeId?: string;
}) => {
  const response = await httpClient.put(
    `/api/v1/product-model-configs/${payload?.id}`,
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
