import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetProductsQuery } from "@/hooks/sale";
import { createModel } from "@/services/sale/model/model.api";
import { IModel } from "@/services/sale/model/model.type";
import { IProduct } from "@/services/sale/product/product.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { BUSINESS_TYPE, MERCHANT_STATUS } from "@/utils/enums";
import { useMutation } from "@tanstack/react-query";
import {
  Divider,
  Input,
  InputNumber,
  message,
  Modal,
  Select,
  Spin,
  Typography,
} from "antd";
import convert from "convert-units";
import { FC, useCallback, useEffect, useRef, useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";
import { useDebounceCallback } from "usehooks-ts";
import VariantsListForm from "../product/create/components/VariantsListForm";
import ErrorText from "@/components/helpers/ErrorText";

interface CreateModelModalProps {
  open?: boolean;
  product?: IProduct;
  onClose?: () => void;
  onSuccess?: () => void;
}

const CreateModelModal: FC<CreateModelModalProps> = ({
  open,
  product,
  onClose,
  onSuccess,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const methods = useForm<Partial<IModel>>();

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = methods;

  const submitRef = useRef<HTMLButtonElement>(null);

  const [searchProduct, setSearchProduct] = useState(product?.name || "");
  const searchProductDebounce = useDebounceCallback(setSearchProduct, 800);

  const { data: products, isLoading } = useGetProductsQuery(
    {
      storeId: store?.id,
      search: searchProduct,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const createModelMutation = useMutation({
    mutationFn: createModel,
    onSuccess() {
      setSearchProduct("");
      onSuccess?.();
      reset();
      message.success("Create model successfully");
    },
    onError(error: any) {
      message.error(error?.response?.data?.message || "Create model failed");
    },
  });

  const onSubmit = useCallback(
    (values?: Partial<IModel>) => {
      if (values?.weight) {
        values.weight = convert(values.weight).from("kg").to("g");
      }
      if (values?.height) {
        values.height = convert(values.height).from("cm").to("mm");
      }

      if (values?.length) {
        values.length = convert(values.length).from("cm").to("mm");
      }
      if (values?.width) {
        values.width = convert(values.width).from("cm").to("mm");
      }

      if (values?.configs?.length) {
        values.configs = values?.configs?.map((config) => ({
          ...config,
          storeId: store?.id,
        }));
      }

      createModelMutation.mutate({
        data: {
          ...values,
          storeId: store?.id,
          price: (values?.price || 0) * 100,
          onlinePrice: (values?.onlinePrice || 0) * 100,
        },
      });
    },
    [createModelMutation, store?.id]
  );

  useEffect(() => {
    if (product) {
      setValue("product", product);
    }
  }, [product, setValue]);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      confirmLoading={createModelMutation.isPending}
      onOk={() => submitRef.current?.click()}
      okText="Create"
      title="Create product model"
      width={800}
    >
      <FormProvider {...methods}>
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
                render={({ field }) => {
                  return (
                    <>
                      <Input
                        {...field}
                        placeholder="Enter model name"
                        status={errors?.name ? "error" : undefined}
                      />
                      {errors?.name && (
                        <span className="text-red-500 text-xs">
                          {errors?.name?.message}
                        </span>
                      )}
                    </>
                  );
                }}
              />
            </div>

            <div className="grid">
              <Typography.Text strong>
                Weight<span className="text-red-500">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="weight"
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
                      <InputNumber
                        {...field}
                        suffix="kg"
                        placeholder="Model weight"
                        className="w-full"
                        controls={false}
                        status={errors?.weight ? "error" : undefined}
                      />
                      {errors?.weight && (
                        <span className="text-red-500 text-xs">
                          {errors?.weight?.message}
                        </span>
                      )}
                    </>
                  );
                }}
              />
            </div>

            <div className="grid">
              <Typography.Text strong>
                Width<span className="text-red-500">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="width"
                defaultValue={10}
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
                      <InputNumber
                        {...field}
                        suffix="cm"
                        min={10}
                        placeholder="Model width"
                        className="w-full"
                        controls={false}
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
                Height<span className="text-red-500">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="height"
                defaultValue={10}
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
                      <InputNumber
                        {...field}
                        suffix="cm"
                        min={10}
                        placeholder="Model height"
                        className="w-full"
                        controls={false}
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
                Length<span className="text-red-500">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="length"
                defaultValue={10}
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
                      <InputNumber
                        {...field}
                        suffix="cm"
                        min={10}
                        placeholder="Model length"
                        className="w-full"
                        controls={false}
                        status={error && "error"}
                      />
                      <ErrorText message={error?.message} />
                    </>
                  );
                }}
              />
            </div>

            {/* <div className="grid">
            <Typography.Text strong>Variant: </Typography.Text>
            <Controller
              control={control}
              name="variant.id"
              render={({ field }) => {
                return (
                  <>
                    <Select
                      {...field}
                      className="w-full"
                      placeholder="Select variant"
                      filterOption={false}
                      showSearch
                      onSearch={searchVariantDebounce}
                      options={variants?.data?.map((item) => ({
                        ...item,
                        label: `${item.value} ${item?.attribute?.name}`,
                        value: item.id,
                      }))}
                    />
                    {errors?.variant?.id && (
                      <span className="text-red-500 text-xs">
                        {errors?.variant?.id?.message}
                      </span>
                    )}
                  </>
                );
              }}
            />
          </div> */}

            <div className="grid">
              <Typography.Text strong>
                Price<span className="text-red-500">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="price"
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
                      <InputNumber
                        {...field}
                        prefix={store?.setting?.currency}
                        placeholder="Model price"
                        className="w-full"
                        controls={false}
                        status={errors?.price ? "error" : undefined}
                      />
                      {errors?.price && (
                        <span className="text-red-500 text-xs">
                          {errors?.price?.message}
                        </span>
                      )}
                    </>
                  );
                }}
              />
            </div>
            {store?.businessType === BUSINESS_TYPE.RESTAURANT && (
              <div className="grid">
                <Typography.Text strong>Online Price: </Typography.Text>
                <Controller
                  control={control}
                  name="onlinePrice"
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
                        <InputNumber
                          {...field}
                          prefix={store?.setting?.currency}
                          placeholder="Model online price"
                          className="w-full"
                          controls={false}
                          status={errors?.onlinePrice ? "error" : undefined}
                        />
                        {errors?.onlinePrice && (
                          <span className="text-red-500 text-xs">
                            {errors?.onlinePrice?.message}
                          </span>
                        )}
                      </>
                    );
                  }}
                />
              </div>
            )}

            <div className="grid">
              <Typography.Text strong>Product: </Typography.Text>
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
                        disabled={!!product}
                        className="w-full text-w-500px"
                        placeholder="Select product"
                        filterOption={false}
                        showSearch
                        onSearch={searchProductDebounce}
                        status={errors?.product?.id ? "error" : undefined}
                        options={products?.data?.map((item) => ({
                          ...item,
                          label: `${item.name} ${
                            item?.category?.name
                              ? `(${item?.category?.name})`
                              : ""
                          }`,
                          value: item.id,
                        }))}
                        loading={isLoading}
                        notFoundContent={
                          isLoading ? <Spin size="small" /> : null
                        }
                      />
                      {errors?.product?.id && (
                        <span className="text-red-500 text-xs">
                          {errors?.product?.id?.message}
                        </span>
                      )}
                    </>
                  );
                }}
              />
            </div>

            <div className="grid">
              <Typography.Text strong>Status: </Typography.Text>
              <Controller
                control={control}
                name="status"
                defaultValue={MERCHANT_STATUS.INACTIVE}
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
                        className="w-full"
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
                      {errors?.product?.id && (
                        <span className="text-red-500 text-xs">
                          {errors?.product?.id?.message}
                        </span>
                      )}
                    </>
                  );
                }}
              />
            </div>

            <div className="grid">
              <Typography.Text strong>Description: </Typography.Text>
              <Controller
                control={control}
                name="description"
                render={({ field }) => {
                  return (
                    <>
                      <Input.TextArea
                        {...field}
                        placeholder="Enter model description"
                      />
                    </>
                  );
                }}
              />
            </div>

            {[BUSINESS_TYPE.RETAIL, BUSINESS_TYPE.GROCERY].includes(
              store?.businessType
            ) && (
              <>
                <Divider className="my-2" />
                <Typography.Text strong>
                  Variants of default model
                </Typography.Text>
                <VariantsListForm name="configs" />
              </>
            )}
          </div>

          <button className="hidden" ref={submitRef} />
        </form>
      </FormProvider>
    </Modal>
  );
};

export default CreateModelModal;
