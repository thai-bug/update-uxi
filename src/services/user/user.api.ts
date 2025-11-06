import httpClient from "@/client/httpClient";

export const createUser = async (data: any) => {
  const response = await httpClient.post("/api/v1/users", data);

  return response.data;
};

export const getUsers = async (payload: any) => {
  const response = await httpClient.get("/api/v1/users", {
    params: payload,
  });

  return response.data;
};

export const getUserDetail = async (id?: string) => {
  const response = await httpClient.get(`/api/v1/users/${id}`);

  return response.data;
};

export const register = async (data: any) => {
  const response = await httpClient.post("/api/v1/users", data);

  return response.data;
};

export const genOTP = async () => {
  const response = await httpClient.get("/api/v1/users/otp");

  return response.data;
};

export const verifyAccount = async (payload: {
  identity: string;
  otp: string;
}) => {
  const response = await httpClient.post("/api/v1/users/verify", payload);

  return response.data;
};
