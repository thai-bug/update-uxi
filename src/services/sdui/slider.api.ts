import httpClient from "@/client/httpClient";

export const getSliders = async (options: any) => {
  const response = await httpClient.get("/api/v1/sdui-sliders", {
    params: options,
  });

  return response.data;
};

export const createSlider = async (payload: { data: any; options?: any }) => {
  const response = await httpClient.post("/api/v1/sdui-sliders", payload.data, {
    params: payload.options,
  });

  return response.data;
};
