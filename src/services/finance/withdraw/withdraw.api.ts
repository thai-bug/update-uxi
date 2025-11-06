import httpClient from "@/client/httpClient";

export const getWithdrawList = async (queries?: any) => {
  const response = await httpClient.get("/api/v1/withdraw", {
    params: queries,
  });

  return response.data;
};

export const createWithdraw = async (data: { payload: any; options?: any }) => {
  const response = await httpClient.post("/api/v1/withdraw", data.payload, {
    params: data.options,
  });

  return response.data;
};
