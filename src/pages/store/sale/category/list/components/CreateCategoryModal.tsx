import CustomUpload from "@/components/helpers/CustomUpload";
import ErrorText from "@/components/helpers/ErrorText";
import { uploadImage } from "@/services/files/file.api";
import { createCategory } from "@/services/sale/category/category.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import {
  Input,
  InputNumber,
  message,
  Modal,
  Typography,
  UploadFile,
} from "antd";
import { get } from "lodash";
import { FC, useCallback, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface CreateCategoryModalProps {
  open?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

const CreateCategoryModal: FC<CreateCategoryModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const store = useRecoilValue(CurrentStoreState);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<{
    name: string;
    sortIndex?: number;
    description?: string;
  }>();

  const submitRef = useRef<HTMLButtonElement>(null);

  const [fileList, setFileList] = useState<UploadFile[]>([]);

  const createCategoryMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      message.success("Create category success");
      onSuccess?.();
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || "Create category failed");
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      createCategoryMutation.mutate({
        ...values,
        storeId: store?.id,
        image: get(fileList, "[0].url", ""),
      });
    },
    [createCategoryMutation, fileList, store?.id]
  );

  return (
    <Modal
      title="Add category"
      open={open}
      okText="Save"
      onOk={() => submitRef?.current?.click()}
      confirmLoading={createCategoryMutation.isPending}
      onCancel={onClose}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          <div className="grid">
            <Typography.Text strong>
              Name<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="name"
              rules={{
                validate: (e) => {
                  if (!e) {
                    return "This field is required";
                  }
                },
              }}
              render={({ field }) => (
                <>
                  <Input {...field} placeholder="Name" />{" "}
                  <ErrorText message={errors?.name?.message} />
                </>
              )}
            />
          </div>

          <div className="grid">
            <Typography.Text strong>Index</Typography.Text>
            <Controller
              control={control}
              name="sortIndex"
              rules={{
                validate: (e) => {
                  if (!!e && e <= 0) {
                    return "Index must be greater than 0";
                  }
                },
              }}
              render={({ field }) => (
                <>
                  <InputNumber
                    {...field}
                    className="w-full"
                    controls={false}
                    placeholder="Sort index of category"
                  />
                  <ErrorText message={errors?.sortIndex?.message} />
                </>
              )}
            />
          </div>

          <div className="grid">
            <Typography.Text strong>Image: </Typography.Text>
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
          </div>

          <div className="grid">
            <Typography.Text strong>Description: </Typography.Text>
            <Controller
              control={control}
              name="description"
              render={({ field }) => (
                <>
                  <Input.TextArea
                    {...field}
                    placeholder="Description of category"
                  />
                </>
              )}
            />
          </div>
        </div>

        <button hidden ref={submitRef} type="submit" />
      </form>
    </Modal>
  );
};

export default CreateCategoryModal;
