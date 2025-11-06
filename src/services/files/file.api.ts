import httpClient from "@/client/httpClient";

export const uploadImage = async (data: any) => {
  const response = await httpClient.post("/api/v1/files", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
};

export const uploadDocument = async (data: any, options?: any) => {
  const response = await httpClient.post(
    "/api/v1/files/documents",
    data,
    options
  );

  return response.data;
};
