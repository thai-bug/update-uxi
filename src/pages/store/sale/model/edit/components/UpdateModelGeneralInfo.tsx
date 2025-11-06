import { Editor } from "@/components/helpers/Editor";
import ErrorText from "@/components/helpers/ErrorText";
import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetProductsQuery } from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { updateModel } from "@/services/sale/model/model.api";
import { IModel } from "@/services/sale/model/model.type";
import { BUSINESS_TYPE, MERCHANT_STATUS } from "@/utils/enums";
import { SaveOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import {
  Button,
  Divider,
  Input,
  InputNumber,
  message,
  Select,
  Switch,
  Typography,
} from "antd";
import convert from "convert-units";
import { FC, useCallback, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useDebounceCallback } from "usehooks-ts";

interface UpdateModelGeneralInfoProps {
  data?: IModel;
  slug: string;
  onSuccess: () => void;
}

const UpdateModelGeneralInfo: FC<UpdateModelGeneralInfoProps> = ({
  data,
  slug,
  onSuccess,
}) => {
  const {
    control,
    handleSubmit,

    reset,
  } = useForm<Partial<IModel>>();

  const [searchProduct, setSearchProduct] = useState(data?.product?.name);
  const searchProductDebounce = useDebounceCallback(setSearchProduct, 800);

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
    enabled: !!slug,
  });

  const { data: products, isLoading: isLoadingProducts } = useGetProductsQuery(
    {
      storeId: store?.id,
      search: searchProduct,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const updateModelMutation = useMutation({
    mutationFn: updateModel,
    onSuccess() {
      message.success("Update model successfully");
      onSuccess?.();
    },
    onError(error: any) {
      message.error(error?.response?.data?.message || "Update model failed");
    },
  });

  const onSubmit = useCallback(
    (values: Partial<IModel>) => {
      const request = {
        product: {
          id: values?.product?.id,
        },
        sku: values?.sku,
        status: values?.status,
        name: values?.name,
        description: values?.description,
        isDefault: values?.isDefault,
        price: (values?.price || 0) * 100,
        onlinePrice: (values?.onlinePrice || 0) * 100,
        weight: convert(values?.weight || 0)
          .from("kg")
          .to("g"),
      };

      updateModelMutation.mutate({
        id: data?.id,
        data: request,
        storeId: store?.id,
      });
    },
    [data?.id, store?.id, updateModelMutation]
  );

  useEffect(() => {
    if (!data) {
      return;
    }

    reset({
      ...data,
      price: (data?.price || 0) / 100,
      onlinePrice: (data?.onlinePrice || 0) / 100,
      weight: convert(data?.weight || 0)
        .from("g")
        .to("kg"),
    });
  }, [data, reset]);

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2 md:grid-cols-2 place-items-start">
          <div className="grid gap-2 w-full">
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
                render={({ field, fieldState: { error } }) => {
                  return (
                    <>
                      <Input
                        {...field}
                        placeholder="Enter name"
                        status={error && "error"}
                      />
                      <ErrorText message={error?.message} />
                    </>
                  );
                }}
              />
            </div>

            <div className="grid">
              <Typography.Text strong>
                Price<span className="text-red-500">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="price"
                defaultValue={0}
                rules={{
                  required: "This field is required",
                }}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <>
                      <InputNumber
                        controls={false}
                        {...field}
                        suffix={store?.currency || "AUD"}
                        className="w-full"
                        placeholder="Enter price"
                        status={error && "error"}
                      />
                      <ErrorText message={error?.message} />
                    </>
                  );
                }}
              />
            </div>

            {![BUSINESS_TYPE.RETAIL, BUSINESS_TYPE.GROCERY]?.includes(
              store?.businessType as BUSINESS_TYPE
            ) && (
              <div className="grid">
                <Typography.Text strong>Online Price</Typography.Text>
                <Controller
                  control={control}
                  name="onlinePrice"
                  defaultValue={0}
                  render={({ field }) => {
                    return (
                      <>
                        <InputNumber
                          controls={false}
                          {...field}
                          suffix={store?.currency || "AUD"}
                          className="w-full"
                          placeholder="Enter price"
                        />
                      </>
                    );
                  }}
                />
              </div>
            )}

            {[BUSINESS_TYPE.RETAIL, BUSINESS_TYPE.GROCERY]?.includes(
              store?.businessType as BUSINESS_TYPE
            ) && (
              <div className="grid">
                <Typography.Text strong>
                  SKU<span className="text-red-500">*</span>
                </Typography.Text>
                <Controller
                  control={control}
                  name="sku"
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field, fieldState: { error } }) => {
                    return (
                      <>
                        <Input
                          {...field}
                          className="w-full"
                          placeholder="Enter SKU"
                          status={error && "error"}
                        />
                        <ErrorText message={error?.message} />
                      </>
                    );
                  }}
                />
              </div>
            )}

            <div className="">
              <Typography.Text strong>Default of product</Typography.Text>
              <br />
              <Controller
                control={control}
                name="isDefault"
                render={({ field }) => {
                  return (
                    <>
                      <Switch
                        onChange={(e) => {
                          field.onChange(e);
                        }}
                        checked={field.value}
                      />
                    </>
                  );
                }}
              />
            </div>
          </div>

          <div className="grid gap-2 w-full">
            <div className="grid">
              <Typography.Text strong>
                Weight<span className="text-red-500">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="weight"
                defaultValue={0}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <>
                      <InputNumber
                        controls={false}
                        {...field}
                        suffix="kg"
                        className="w-full"
                        placeholder="Enter weight"
                        status={error && "error"}
                      />
                      <ErrorText message={error?.message} />
                    </>
                  );
                }}
              />
            </div>

            <div className="grid">
              <Typography.Text strong>Product</Typography.Text>
              <Controller
                control={control}
                name="product.id"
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
                      <Select
                        {...field}
                        disabled
                        className="text-w-500px"
                        placeholder="Select product"
                        filterOption={false}
                        showSearch
                        loading={isLoadingProducts}
                        onSearch={searchProductDebounce}
                        options={products?.data?.map((product) => ({
                          value: product?.id,
                          label: product?.name,
                        }))}
                      />
                    </>
                  );
                }}
              />
            </div>

            <div className="grid">
              <Typography.Text strong>Status</Typography.Text>
              <Controller
                control={control}
                name="status"
                render={({ field }) => {
                  return (
                    <>
                      <Select
                        {...field}
                        placeholder="Select status"
                        options={[
                          {
                            label: (
                              <MerchantStatusTag
                                statusId={MERCHANT_STATUS.ACTIVE}
                              />
                            ),
                            value: MERCHANT_STATUS.ACTIVE,
                          },
                          {
                            label: (
                              <MerchantStatusTag
                                statusId={MERCHANT_STATUS.INACTIVE}
                              />
                            ),
                            value: MERCHANT_STATUS.INACTIVE,
                          },
                        ]}
                      />
                    </>
                  );
                }}
              />
            </div>
          </div>

          <div className="col-span-2 w-full">
            <Controller
              control={control}
              name="description"
              render={({ field }) => {
                return <Editor {...field} placeholder="Description" />;
              }}
            />
          </div>
        </div>

        <Divider />
        <div className="mt-2 text-right">
          <Button
            htmlType="submit"
            icon={<SaveOutlined />}
            loading={updateModelMutation.isPending}
          >
            Save
          </Button>
        </div>
      </form>
    </div>
  );
};

export default UpdateModelGeneralInfo;
