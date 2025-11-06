import httpClient from "@/client/httpClient";

export const bulkUpsertPages = async (data: {
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.post(
    "/api/v1/sdui-pages/bulk-upsert",
    data.payload,
    {
      params: data.options,
    }
  );

  return response.data;
};

export const deletePage = async (data: { code: string; options?: any }) => {
  const response = await httpClient.delete(`/api/v1/sdui-pages/${data?.code}`, {
    params: data.options,
  });

  return response.data;
};
