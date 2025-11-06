import CustomUpload from "@/components/helpers/CustomUpload";
import { uploadImage } from "@/services/files/file.api";
import { updateStore } from "@/services/store/store.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import { message, Modal, UploadFile } from "antd";
import { get } from "lodash";
import React, { FC, useCallback, useEffect } from "react";
import { useRecoilValue } from "recoil";

interface UploadImageModalProps {
  open?: boolean;
  type?: "banner" | "logo";
  onUploaded?: () => void;
  onClose?: () => void;
}

const UploadImageModal: FC<UploadImageModalProps> = ({
  open,
  type = "banner", // banner or logo.
  onUploaded,
  onClose,
}) => {
  const store = useRecoilValue(CurrentStoreState);
  const [fileList, setFileList] = React.useState<UploadFile[]>([]);

  const updateStoreMutation = useMutation({
    mutationFn: updateStore,
    onSuccess: () => {
      onUploaded?.();
    },
    onError(e: any) {
      message.error(e?.response?.data?.message || "Update store failed");
    },
  });

  const handleUpload = useCallback(() => {
    const request: Record<any, any> = {};

    switch (type) {
      case "logo":
        request.logo = get(fileList, "[0].url", "");
        break;

      case "banner":
        request.image = get(fileList, "[0].url", "");
        break;
    }

    updateStoreMutation.mutate({
      storeId: store?.id as string,
      payload: request,
    });
  }, [fileList, store?.id, type, updateStoreMutation]);

  useEffect(() => {
    if (!open) {
      setFileList([]);
    }
  }, [open]);

  return (
    <Modal
      title={`Upload store ${type}`}
      open={open}
      onCancel={onClose}
      okText="Upload"
      onOk={handleUpload}
      confirmLoading={updateStoreMutation.isPending}
    >
      <CustomUpload
        uploadCallback={uploadImage}
        accept="image/*"
        listType="picture-card"
        maxCount={1}
        onUploaded={(e) => {
          setFileList((prev) => [...prev, e]);
        }}
        onRemove={({ uid }) => {
          setFileList((prev) => {
            return prev.filter((item) => item.uid !== uid);
          });
        }}
        filesList={fileList}
      />
    </Modal>
  );
};

export default UploadImageModal;
