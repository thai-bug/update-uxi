import CustomUpload from "@/components/helpers/CustomUpload";
import ErrorText from "@/components/helpers/ErrorText";
import { useGetCategoryDetailQuery } from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { uploadImage } from "@/services/files/file.api";
import { updateCategory } from "@/services/sale/category/category.api";
import { MERCHANT_STATUS } from "@/utils/enums";
import { ReloadOutlined, SaveOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import {
  Button,
  Card,
  Divider,
  Input,
  message,
  Select,
  Tag,
  Typography,
  UploadFile,
} from "antd";
import { get } from "lodash";
import { useCallback, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ulid } from "ulid";

const routeApi = getRouteApi("/_authenticated/$slug/sales/categories/$id/edit");

const UpdateCategoryPage = () => {
  const { slug, id } = routeApi.useParams();
  const navigate = routeApi.useNavigate();
  const { control, handleSubmit, setValue } = useForm();

  const [fileList, setFileList] = useState<UploadFile[]>([]);

  const { data: store } = useGetStoreDetailQuery(slug, {
    enabled: !!slug,
    refetchOnWindowFocus: false,
  });

  const {
    data: category,
    isLoading,
    refetch,
  } = useGetCategoryDetailQuery(
    id,
    {
      storeId: store?.id,
    },
    {
      enabled: !!store?.id,
      refetchOnWindowFocus: false,
    }
  );

  const updateMutation = useMutation({
    mutationFn: updateCategory,
    onSuccess: () => {
      message.success("Update category successfully");
      navigate({
        to: `/$slug/sales/categories/${id}`,
      });
    },
    onError(e: any) {
      message.error(e?.response?.data?.message || "Update category failed");
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      updateMutation.mutate({
        id: id,
        payload: {
          ...values,
          image: get(fileList, "[0].url", ""),
        },
        options: {
          storeId: store?.id,
        },
      });
    },
    [fileList, id, store?.id, updateMutation]
  );

  useEffect(() => {
    setValue("statusId", category?.status);
    setValue("name", category?.name);
    if (category?.image) {
      setFileList([
        { uid: ulid(), name: category?.name, url: category?.image },
      ]);
    }
  }, [category?.image, category?.name, category?.status, setValue]);

  return (
    <Card
      title={`Update ${category?.name || ""}`}
      loading={isLoading}
      extra={<Button icon={<ReloadOutlined />} onClick={() => refetch()} />}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid md:grid-cols-2 gap-2">
          <div className="grid gap-1">
            <Typography.Text strong>Name:</Typography.Text>
            <Controller
              control={control}
              name="name"
              render={({ field, fieldState: { error } }) => (
                <>
                  <Input
                    {...field}
                    type="text"
                    className="w-full"
                    defaultValue={category?.name}
                  />
                  <ErrorText message={error?.message?.toString()} />
                </>
              )}
            />
          </div>

          <div className="grid gap-1">
            <Typography.Text strong>Status:</Typography.Text>
            <Controller
              control={control}
              name="status"
              render={({ field, fieldState: { error } }) => (
                <>
                  <Select {...field}>
                    <Select.Option value={MERCHANT_STATUS.ACTIVE}>
                      <Tag color="green">Active</Tag>
                    </Select.Option>
                    <Select.Option value={MERCHANT_STATUS.INACTIVE}>
                      <Tag color="yellow">Inactive</Tag>
                    </Select.Option>
                  </Select>
                  <ErrorText message={error?.message?.toString()} />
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
        </div>

        <Divider />

        <div className="flex justify-end">
          <Button
            htmlType="submit"
            icon={<SaveOutlined />}
            loading={updateMutation.isPending}
          >
            Update
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default UpdateCategoryPage;
