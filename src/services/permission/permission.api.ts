import httpClient from "@/client/httpClient";

export const getPermissions = async (data: any) => {
  const response = await httpClient.get("/api/v1/permissions/permissions", {
    params: data,
  });

  return response.data;
};

export const getRoles = async (data: any) => {
  const response = await httpClient.get("/api/v1/permissions/roles", {
    params: data,
  });

  return response.data;
};

export const getGroups = async (data: any) => {
  const response = await httpClient.get("/api/v1/permissions/groups", {
    params: data,
  });

  return response.data;
};
