import {
  useGetAttributeDetailQuery,
  useGetAttributesQuery,
} from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";

import { createVariant } from "@/services/sale/variant/variant.api";
import { IVariant } from "@/services/sale/variant/variant.type";
import { SaveOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import {
  Button,
  Card,
  Divider,
  Input,
  message,
  Select,
  Typography,
} from "antd";

import React, { useCallback, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

const routeApi = getRouteApi("/_authenticated/$slug/sales/variants/create");

const CreateVariantPage = () => {
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<Partial<IVariant>>();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const { data: attribute } = useGetAttributeDetailQuery(
    queries?.attributeId,
    {
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id && !!queries?.attributeId,
    }
  );

  const { data: attributes } = useGetAttributesQuery(
    {
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id && !queries?.attributeId,
    }
  );

  const createVariantMutation = useMutation({
    mutationFn: createVariant,
    onSuccess(data: IVariant) {
      message.success("Create variant successfully");

      navigate({
        to: `/${slug}/sales/variants/${data?.id}`,
      });
    },
    onError(error: any) {
      message.error(error?.response?.data?.message || "Create variant failed");
    },
  });

  const onSubmit = useCallback(
    (values: Partial<IVariant>) => {
      const payload = {
        ...values,
      };
      createVariantMutation.mutate({
        storeId: store?.id,
        data: payload,
      });
    },
    [createVariantMutation, store?.id]
  );

  useEffect(() => {
    if (!attribute) {
      return;
    }

    setValue("attribute.id", attribute?.id || "");
  }, [attribute, setValue]);

  return (
    <Card title="Create Variant">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid md:grid-cols-2 gap-8 place-items-start">
          <div className="grid gap-2 w-full">
            <div className="grid">
              <Typography.Text strong>Attribute</Typography.Text>
              <Controller
                control={control}
                name="attribute.id"
                render={({ field }) => {
                  return (
                    <>
                      <Select
                        {...field}
                        disabled={!!attribute}
                        options={
                          attribute
                            ? [
                                {
                                  ...attribute,
                                  value: attribute?.id,
                                  label: attribute?.name,
                                },
                              ]
                            : attributes?.data?.map((item) => ({
                                ...item,
                                value: item?.id,
                                label: item?.name,
                              }))
                        }
                        placeholder="Select attribute"
                      />
                    </>
                  );
                }}
              />
            </div>

            <div className="grid">
              <Typography.Text strong>Value</Typography.Text>
              <Controller
                control={control}
                name="value"
                rules={{
                  validate: (e) => {
                    if (!e) {
                      return "This field is required";
                    }
                  },
                }}
                render={({ field }) => {
                  return (
                    <>
                      <Input {...field} placeholder="Value of variant" />
                      {errors.value && (
                        <span className="text-red-500 text-xs">
                          {errors.value.message}
                        </span>
                      )}
                    </>
                  );
                }}
              />
            </div>
          </div>

          <div className="grid gap-2 w-full">
            <div className="grid">
              <Typography.Text strong>Unit</Typography.Text>
              <Controller
                control={control}
                name="unit"
                render={({ field }) => {
                  return (
                    <>
                      <Input {...field} placeholder="Unit of variant" />
                    </>
                  );
                }}
              />
            </div>
          </div>

          <div className="col-span-2 w-full">
            <Typography.Text strong>Description</Typography.Text>
            <Controller
              control={control}
              name="description"
              render={({ field }) => {
                return (
                  <>
                    <Input.TextArea
                      {...field}
                      placeholder="Description of variant"
                      autoSize={{ minRows: 3 }}
                    />
                  </>
                );
              }}
            />
          </div>
        </div>

        {/* <Divider />
        <div>
          <Typography.Text strong>Image</Typography.Text>
          <Upload
            listType="picture-circle"
            className="avatar-uploader"
            headers={UploadHeaders}
            action={`${import.meta.env.VITE_MERCHANT_ADMIN_API_URL}/api/v1/files`}
            onChange={({ fileList }: { fileList: any[] }) => {
              setImage(fileList);
            }}
            onRemove={(file) => {
              setImage((prev) => prev?.filter((item) => item.uid !== file.uid));
            }}
            fileList={image as RcFile[]}
          >
            {image?.length === 0 && (
              <div>
                <PlusOutlined />
                <div style={{ marginTop: 8 }}></div>
              </div>
            )}
          </Upload>
        </div> */}

        <Divider />

        <div>
          <Button
            type="primary"
            htmlType="submit"
            icon={<SaveOutlined />}
            loading={createVariantMutation.isPending}
          >
            Create
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default CreateVariantPage;
