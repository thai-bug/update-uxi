import httpClient from "@/client/httpClient";
import { IModel } from "./model.type";

export const createModel = async (payload: { data?: Partial<IModel> }) => {
  const response = await httpClient.post(`/api/v1/product-models`, {
    ...payload.data,
  });

  return response?.data;
};

export const getModels = async (options?: any) => {
  const response = await httpClient.get(`/api/v1/product-models`, {
    params: options,
  });

  return response?.data;
};

export const getModel = async (payload?: { id?: string; queries?: any }) => {
  const response = await httpClient.get(
    `/api/v1/product-models/${payload?.id}`,
    {
      params: payload?.queries,
    }
  );

  return response?.data;
};

export const updateModel = async (payload: {
  id?: string;
  data?: any;
  storeId?: string;
}) => {
  const response = await httpClient.put(
    `/api/v1/product-models/${payload.id}`,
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

export const deleteModel = async (payload: { id: string; options?: any }) => {
  const response = await httpClient.delete(
    `/api/v1/product-models/${payload.id}`,
    {
      params: payload.options,
    }
  );

  return response?.data;
};

// export const updateOption = async (payload: {
//   id?: string;
//   data?: Partial<IOption>;
//   storeId?: string;
// }) => {
//   const response = await httpClient.put(
//     `/api/v1/product-options/${payload.id}`,
//     {
//       ...payload.data,
//     },
//     {
//       params: {
//         storeId: payload.storeId,
//       },
//     }
//   );

//   return response?.data;
// };
