import httpClient from "@/client/httpClient";
import { IVariant } from "./variant.type";
import { omit } from "lodash";

export const createVariant = async (payload?: {
  storeId?: string;
  data: Partial<IVariant>;
}) => {
  const response = await httpClient.post("/api/v1/variants", payload?.data, {
    params: {
      storeId: payload?.storeId,
    },
  });

  return response?.data;
};

export const getVariants = async (options?: any) => {
  const response = await httpClient.get(`/api/v1/variants`, {
    params: omit(options, ["entity", "entityId"]),
  });

  return response?.data;
};

export const getVariantDetail = async (id?: string, queries?: any) => {
  const response = await httpClient.get(`/api/v1/variants/${id}`, {
    params: queries,
  });

  return response.data;
};

export const updateVariant = async (payload: {
  id?: string;
  data?: Partial<IVariant>;
  storeId?: string;
}) => {
  const response = await httpClient.put(
    `/api/v1/variants/${payload.id}`,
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
