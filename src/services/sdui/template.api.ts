import httpClient from "@/client/httpClient";

export const getTemplates = async (queries: any) => {
  const response = await httpClient.get("/api/v1/templates", {
    params: queries,
  });

  return response.data;
};

export const getTemplateDetail = async (code: string, queries: any) => {
  const response = await httpClient.get(`/api/v1/templates/${code}`, {
    params: queries,
  });

  return response.data;
};

export const updateTemplate = async (data: { code: string; payload: any }) => {
  const response = await httpClient.put(
    `/api/v1/templates/${data.code}`,
    data.payload
  );

  return response.data;
};

export const createPage = async (data: { options?: any; payload: any }) => {
  const response = await httpClient.post(`/api/v1/sdui-pages`, data.payload, {
    params: data?.options,
  });

  return response.data;
};

export const getTemplatePages = async (data: {
  templateCode: string;
  storeId: string;
}) => {
  const response = await httpClient.get(`/api/v1/sdui-pages`, {
    params: data,
  });

  return response.data;
};

export const getPageDetail = async (code: string, options?: any) => {
  const response = await httpClient.get(`/api/v1/sdui-pages/${code}`, {
    params: options,
  });

  return response.data;
};

export const updatePage = async (data: {
  code: string;
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.put(
    `/api/v1/sdui-pages/${data.code}`,
    data.payload,
    {
      params: data?.options,
    }
  );

  return response.data;
};

export const savePageElements = async (data: {
  code: string;
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.put(
    `/api/v1/sdui-pages/${data.code}/elements`,
    data.payload,
    {
      params: data?.options,
    }
  );

  return response.data;
};

export const getTemplateDomains = async (data: {
  code: string;
  options?: any;
}) => {
  const response = await httpClient.get(
    `/api/v1/templates/${data.code}/domains`,
    {
      params: data.options,
    }
  );

  return response.data;
};

export const publishTemplate = async (data: {
  code: string;
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.patch(
    `/api/v1/templates/${data.code}/publish`,
    data.payload,
    {
      params: data?.options,
    }
  );

  return response.data;
};

export const unpublishTemplate = async (data: {
  code: string;
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.patch(
    `/api/v1/templates/${data.code}/unpublish`,
    data.payload,
    {
      params: data?.options,
    }
  );

  return response.data;
};

export const addCustomDomain = async (data: {
  code: string;
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.post(
    `/api/v1/templates/${data.code}/domains`,
    data.payload,
    {
      params: data.options,
    }
  );

  return response.data;
};

export const removeCustomDomain = async (data: {
  code: string;
  id: string;
  options?: any;
}) => {
  const response = await httpClient.delete(
    `/api/v1/templates/${data.code}/domains/${data.id}`,
    {
      params: data.options,
    }
  );

  return response.data;
};

export const verifyDomain = async (data: {
  code: string;
  payload: any;
  options?: any;
}) => {
  const response = await httpClient.post(
    `/api/v1/templates/${data.code}/domains-verify`,
    data.payload,
    {
      params: data.options,
    }
  );
  return response.data;
};
