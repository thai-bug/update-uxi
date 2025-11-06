import httpClient from "@/client/httpClient";

export const getNotifications = async (options?: any) => {
  const response = await httpClient.get("/api/v1/notifications", {
    params: options,
  });

  return response.data;
};

export const countUnreadNotifications = async (options?: any) => {
  const response = await httpClient.get("/api/v1/notifications/unread", {
    params: options,
  });

  return response.data;
};
