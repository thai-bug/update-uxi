import { HttpRequestHeader } from "antd/es/upload/interface";

export const UploadHeaders: HttpRequestHeader = {
  Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
};
