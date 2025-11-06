import httpClient from "@/client/httpClient";

export const getStorageLabels = async (payload: any) => {
  const response = await httpClient.get("/api/v1/ffm/storage-labels", {
    params: payload,
  });

  return response.data;
};

export const getStorageLabelHistories = async (payload: any) => {
  const response = await httpClient.get(`/api/v1/ffm/storage-label-histories`, {
    params: payload,
  });

  return response.data;
};
