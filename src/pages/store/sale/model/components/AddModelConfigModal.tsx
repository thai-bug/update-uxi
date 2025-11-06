import {
  useGetAttributesQuery,
  useGetModelsQuery,
  useGetVariantsQuery,
} from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import {
  createModelConfig,
  updateModelConfig,
} from "@/services/sale/model-config/model-config.api";
import { IModelConfig } from "@/services/sale/model-config/model-config.type";
import { IModel } from "@/services/sale/model/model.type";
import { IVariant } from "@/services/sale/variant/variant.type";
import { useMutation } from "@tanstack/react-query";
import { Button, Empty, message, Modal, Select, Spin, Typography } from "antd";
import { FC, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useDebounceCallback } from "usehooks-ts";
import CreateVariantModal from "../../components/CreateVariantModal";
import CreateAttributeModal from "../../components/CreateAttributeModal";
import { createAttribute } from "@/services/sale/attribute/attribute.api";
import { createVariant } from "@/services/sale/variant/variant.api";

interface AddModelConfigModalProps {
  slug: string;
  data?: IModelConfig;
  open?: boolean;
  model?: IModel;

  onClose?: () => void;
  onSuccess?: () => void;
}

const AddModelConfigModal: FC<AddModelConfigModalProps> = ({
  data,
  model,
  open,
  slug,
  onClose,
  onSuccess,
}) => {
  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<{
    model: {
      id?: string;
    };
    attribute: {
      id?: string;
    };
    variant: {
      id?: string;
    };
    price: number;
    onlinePrice: number;
  }>();

  const submitRef = useRef<HTMLButtonElement>(null);

  const attributeId = watch("attribute.id");
  const [openCreateAttribute, setOpenCreateAttribute] = useState(false);
  const [openCreateVariant, setOpenCreateVariant] = useState(false);

  const [searchModel, setSearchModel] = useState(model?.name || "");
  const searchModelDebounce = useDebounceCallback(setSearchModel, 800);

  const [searchAttribute, setSearchAttribute] = useState("");
  const searchAttributeDebounce = useDebounceCallback(setSearchAttribute, 800);

  const [searchVariant, setSearchVariant] = useState("");
  const searchVariantDebounce = useDebounceCallback(setSearchVariant, 800);

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const { data: models } = useGetModelsQuery(
    {
      storeId: store?.id,
      search: searchModel,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id && open,
    }
  );

  const {
    data: attributes,
    isLoading: isLoadingAttributes,
    refetch: refetchAttributes,
  } = useGetAttributesQuery(
    {
      storeId: store?.id,
      search: searchAttribute,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const {
    data: variants,
    isLoading: isLoadingVariants,
    refetch: refetchVariants,
  } = useGetVariantsQuery(
    {
      storeId: store?.id,
      attributeId: attributeId,
      search: searchVariant,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const isUpdated = useMemo(() => {
    return !!data;
  }, [data]);

  const createModelConfigMutation = useMutation({
    mutationFn: createModelConfig,
    onSuccess() {
      message.success("Create model config successfully");
      onSuccess?.();
      reset();
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Create model config failed"
      );
    },
  });

  const updateModelConfigMutation = useMutation({
    mutationFn: updateModelConfig,
    onSuccess() {
      message.success("Update model config successfully");
      onSuccess?.();
      reset();
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Update model config failed"
      );
    },
  });

  const createAttributeMutation = useMutation({
    mutationFn: createAttribute,
    onSuccess: () => {
      refetchAttributes();
    },
  });

  const createVariantMutation = useMutation({
    mutationFn: createVariant,
    onSuccess: () => {
      refetchVariants();
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      const payload = {
        model: values.model,
        variant: values.variant,
        price: values.price * 100,
        onlinePrice: values.onlinePrice * 100,
      };

      if (isUpdated) {
        updateModelConfigMutation.mutate({
          id: data?.id,
          data: payload,
          storeId: store?.id,
        });

        return;
      }

      createModelConfigMutation.mutate({
        data: payload as any,
        storeId: store?.id,
      });
    },
    [
      createModelConfigMutation,
      data?.id,
      isUpdated,
      store?.id,
      updateModelConfigMutation,
    ]
  );

  useEffect(() => {
    if (!data) {
      return;
    }

    reset({
      model: {
        id: data.model.id,
      },
      variant: {
        id: data.variant.id,
      },
      attribute: {
        id: data?.variant?.attribute?.id,
      },
      price: (data.price || 0) / 100,
      onlinePrice: (data.onlinePrice || 0) / 100,
    });
  }, [data, reset]);

  useEffect(() => {
    if (open && model) {
      setValue("model.id", model.id);
    }
  }, [model, open, setValue]);

  return (
    <>
      <Modal
        title={
          isUpdated
            ? `Update model config ${data?.variant?.value}${
                data?.variant?.attribute?.unit &&
                `(${data?.variant?.attribute?.unit})`
              }`
            : "Add model config"
        }
        open={open}
        onCancel={onClose}
        okText="Save"
        onOk={() => submitRef.current?.click()}
        confirmLoading={
          createModelConfigMutation.isPending ||
          updateModelConfigMutation.isPending
        }
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-2">
            <div className="grid">
              <Typography.Text strong>
                Model<span className="text-red-500">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="model.id"
                rules={{
                  validate: (e) => {
                    if (!e) {
                      return "This field is required";
                    }
                  },
                }}
                render={({ field }) => (
                  <>
                    <Select
                      {...field}
                      disabled={!!model}
                      placeholder="Select model"
                      allowClear
                      showSearch
                      filterOption={false}
                      onSearch={searchModelDebounce}
                      options={models?.data?.map((item) => ({
                        label: item?.name,
                        value: item?.id,
                      }))}
                      status={errors?.model?.id ? "error" : undefined}
                    />
                    {errors?.model?.id && (
                      <span className="text-red-500 text-xs">
                        {errors?.model?.id?.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>

            <div className="grid">
              <Typography.Text strong>
                Attribute<span className="text-red-500">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="attribute.id"
                rules={{
                  validate: (e) => {
                    if (!e) {
                      return "This field is required";
                    }
                  },
                }}
                render={({ field }) => (
                  <>
                    <Select
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        setValue("variant.id", undefined);
                      }}
                      placeholder="Select attribute"
                      allowClear
                      showSearch
                      filterOption={false}
                      onSearch={searchAttributeDebounce}
                      options={attributes?.data?.map((item) => ({
                        label: item?.name,
                        value: item?.id,
                      }))}
                      notFoundContent={
                        isLoadingAttributes ? (
                          <Spin />
                        ) : (
                          <>
                            <Empty
                              image={Empty.PRESENTED_IMAGE_SIMPLE}
                              description="No data"
                            />
                            <div className="flex justify-center">
                              <Button
                                onClick={() => {
                                  createAttributeMutation.mutate({
                                    storeId: store?.id,
                                    name: searchAttribute,
                                  });
                                  // setOpenCreateAttribute(true);
                                }}
                              >
                                Create attribute
                              </Button>
                            </div>
                          </>
                        )
                      }
                      status={errors?.attribute?.id ? "error" : undefined}
                    />
                    {errors?.attribute?.id && (
                      <span className="text-red-500 text-xs">
                        {errors?.attribute?.id?.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>

            <div className="grid">
              <Typography.Text strong>
                Variant<span className="text-red-500">*</span>
              </Typography.Text>
              <Controller
                control={control}
                name="variant.id"
                rules={{
                  validate: (e) => {
                    if (!e) {
                      return "This field is required";
                    }
                  },
                }}
                render={({ field }) => (
                  <>
                    <Select
                      {...field}
                      placeholder="Select variant"
                      allowClear
                      showSearch
                      disabled={!attributeId}
                      filterOption={false}
                      onSearch={searchVariantDebounce}
                      notFoundContent={
                        isLoadingVariants ? (
                          <Spin />
                        ) : (
                          <>
                            <Empty
                              image={Empty.PRESENTED_IMAGE_SIMPLE}
                              description="No data"
                            />
                            <div className="flex justify-center">
                              <Button
                                disabled={!attributeId}
                                onClick={() => {
                                  createVariantMutation.mutate({
                                    storeId: store?.id,
                                    data: {
                                      value: searchVariant,
                                      attribute: {
                                        id: attributeId,
                                      },
                                    },
                                  });
                                }}
                              >
                                Create variant
                              </Button>
                            </div>
                          </>
                        )
                      }
                      options={variants?.data?.map((item: IVariant) => ({
                        label: `${item?.value}${
                          item?.attribute?.unit
                            ? `(${item?.attribute?.unit})`
                            : ""
                        }`,
                        value: item?.id,
                      }))}
                      status={errors?.variant?.id ? "error" : undefined}
                    />{" "}
                    {errors?.variant?.id && (
                      <span className="text-red-500 text-xs">
                        {errors?.variant?.id?.message}
                      </span>
                    )}
                  </>
                )}
              />
            </div>

            {/* <div className="grid">
            <Typography.Text strong>Price:</Typography.Text>
            <Controller
              control={control}
              name="price"
              defaultValue={0}
              render={({ field }) => (
                <InputNumber
                        controls={false}
                  {...field}
                  className="w-full"
                  disabled={!variantId}
                  controls={false}
                  placeholder="Enter price"
                  suffix="AUD"
                />
              )}
            />
          </div> */}

            {/* <div className="grid">
            <Typography.Text strong>Online Price:</Typography.Text>
            <Controller
              control={control}
              name="onlinePrice"
              defaultValue={0}
              render={({ field }) => (
                <InputNumber
                        controls={false}
                  {...field}
                  className="w-full"
                  disabled={!variantId}
                  controls={false}
                  placeholder="Enter price"
                  suffix="AUD"
                />
              )}
            />
          </div> */}
          </div>

          <button ref={submitRef} type="submit" className="hidden" />
        </form>
      </Modal>

      <CreateVariantModal
        open={openCreateVariant}
        onClose={() => {
          setOpenCreateVariant(false);
        }}
        onSuccess={() => {
          setOpenCreateVariant(false);
          refetchVariants();
        }}
      />

      <CreateAttributeModal
        open={openCreateAttribute}
        onClose={() => {
          setOpenCreateAttribute(false);
        }}
        onSuccess={() => {
          setOpenCreateAttribute(false);
          refetchAttributes();
        }}
      />
    </>
  );
};

export default AddModelConfigModal;
