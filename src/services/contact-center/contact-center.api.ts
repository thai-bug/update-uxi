import httpClient from "@/client/httpClient";

export const getAvailablePhoneNumbers = async (data: any) => {
  const response = await httpClient.get(
    "/api/v1/contact-centers/phone-numbers/available",
    {
      params: data,
    }
  );
  return response.data;
};

export const getContacts = async (data: any) => {
  const response = await httpClient.get("/api/v1/contact-centers/contacts", {
    params: data,
  });

  return response.data;
};

export const createContact = async (data: any) => {
  const response = await httpClient.post(
    "/api/v1/contact-centers/contacts",
    data
  );

  return response.data;
};

export const getVoiceToken = async (data: any) => {
  const response = await httpClient.get("/api/v1/contact-centers/voice-token", {
    params: data,
  });

  return response.data;
};

export const createMessage = async (data: any) => {
  const response = await httpClient.post(
    "/api/v1/contact-centers/messages",
    data
  );

  return response.data;
};

export const getMessages = async (data: any) => {
  const response = await httpClient.get("/api/v1/contact-centers/messages", {
    params: data,
  });

  return response.data;
};

export const getConversationDetail = async (data: any) => {
  const response = await httpClient.get(
    `/api/v1/contact-centers/conversations/${data?.id}`,
    {
      params: data,
    }
  );

  return response.data;
};

export const getContactDetail = async (data: any) => {
  const response = await httpClient.get(
    `/api/v1/contact-centers/contacts/${data?.id}`,
    {
      params: data,
    }
  );

  return response.data;
};

export const getConversations = async (data: any) => {
  const response = await httpClient.get(
    "/api/v1/contact-centers/conversations",
    {
      params: data,
    }
  );

  return response.data;
};

export const createConversation = async (data: any) => {
  const response = await httpClient.post(
    `/api/v1/contact-centers/conversations`,
    data
  );

  return response.data;
};
