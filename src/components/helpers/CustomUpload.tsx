import { FC, useCallback, useState } from "react";
import { Upload, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";

interface CustomUploadProps {
  fileName?: string;
  accept?: string;
  maxCount?: number;
  filesList?: any[];
  listType?: "text" | "picture" | "picture-card";
  uploadCallback?: (e: any, options?: any) => Promise<void>;
  onUploaded?: (e: any) => void;
  onRemove?: (id: any) => void;
}

const CustomUpload: FC<CustomUploadProps> = ({
  fileName,
  accept,
  maxCount,
  filesList,
  listType,
  uploadCallback,
  onUploaded,
  onRemove,
}) => {
  const [disabled, setDisabled] = useState(false);

  const handleCustomRequest = useCallback(
    async (options: any) => {
      const { file, onSuccess, onError, onProgress } = options;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileName", fileName as string);

      try {
        setDisabled(true);
        const response: any = await uploadCallback?.(formData, {
          onUploadProgress: (event: any) => {
            const percent = Math.round((event.loaded / event.total) * 100);
            onProgress({ percent });
          },
        });

        onSuccess(response, file);
        if (response) {
          if (response?.fileLink) {
            file.url = response.fileLink;
            onUploaded?.({
              ...response,
              type: file.type,
            });
          } else if (typeof response === "string") {
            file.url = response;
            onUploaded?.({
              url: response,
              type: file.type,
            });
          }
        }
      } catch (err) {
        console.error(err);
        onError(err);
        message.error("Upload failed");
      } finally {
        setDisabled(false);
      }
    },
    [fileName, onUploaded, uploadCallback]
  );

  return (
    <Upload
      listType={listType || "picture-circle"}
      className="avatar-uploader"
      customRequest={handleCustomRequest}
      showUploadList={true}
      accept={accept}
      maxCount={maxCount}
      fileList={filesList}
      onRemove={onRemove}
      disabled={disabled}
      // itemRender={renderItem}
    >
      {(filesList?.length || 0) < (maxCount || 1) && (
        <div>
          <UploadOutlined />
          <div style={{ marginTop: 8 }}></div>
        </div>
      )}
    </Upload>
  );
};

export default CustomUpload;
