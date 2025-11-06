import ErrorText from "@/components/helpers/ErrorText";
import { useGetAttributesQuery, useGetProductsQuery } from "@/hooks/sale";
import {
  createProductOption,
  updateProductOption,
} from "@/services/sale/product/product.api";
import { IProduct, IProductOption } from "@/services/sale/product/product.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  Empty,
  Input,
  InputNumber,
  message,
  Modal,
  Select,
  Spin,
  Switch,
  Typography,
} from "antd";
import { cloneDeep, round } from "lodash";
import { FC, useCallback, useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";
import { useDebounceCallback } from "usehooks-ts";

interface CreateProductOptionModalProps {
  open?: boolean;
  product?: IProduct;
  data?: Partial<IProductOption>;
  onClose?: () => void;
  onSuccess?: (
    data: Partial<IProductOption> | Partial<IProductOption>[]
  ) => void;
}

const CreateProductOptionModal: FC<CreateProductOptionModalProps> = ({
  open,
  data,
  product,
  onSuccess,
  onClose,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const { control, handleSubmit, reset, setValue, watch } =
    useForm<Partial<IProductOption>>();

  const watchedValues = watch();

  const submitRef = useRef<HTMLButtonElement>(null);

  const [searchProduct, setSearchProduct] = useState(product?.name);
  const searchProductDebounce = useDebounceCallback(setSearchProduct, 800);

  const [searchAttribute, setSearchAttribute] = useState("");
  const searchAttributeDebounceCallback = useDebounceCallback(
    setSearchAttribute,
    800
  );

  const { data: products } = useGetProductsQuery(
    {
      storeId: store?.id as string,
      storeSlug: store?.slug as string,
      search: searchProduct,
    },
    {
      enabled: !!store?.id && open,
      refetchOnWindowFocus: false,
    }
  );

  const { data: attributes, isLoading: attributesLoading } =
    useGetAttributesQuery(
      {
        storeId: store?.id as string,
        isGettingVariants: true,
        variantSearch: searchAttribute,
      },
      {
        enabled: !!store?.id,
        refetchOnWindowFocus: false,
      }
    );

  const createProductOptionMutation = useMutation({
    mutationFn: createProductOption,
    onSuccess(data: Partial<IProductOption>) {
      message.success("Create product option successfully");
      reset();
      onClose?.();
      const clonedData = cloneDeep(data);
      onSuccess?.(clonedData);
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Create product option failed"
      );
    },
  });

  const updateProductOptionMutation = useMutation({
    mutationFn: updateProductOption,
    onSuccess(data: Partial<IProductOption>) {
      message.success("Update product option successfully");
      reset();
      onClose?.();
      const clonedData = cloneDeep(data);
      onSuccess?.(clonedData);
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Update product option failed"
      );
    },
  });

  const onSubmit = useCallback(
    (values: Partial<IProductOption>) => {
      values.price = (values.price || 0) * 100;
      values.onlinePrice = (values.onlinePrice || 0) * 100;

      if (!data) {
        createProductOptionMutation.mutate({
          payload: values,
          options: { storeId: store?.id as string },
        });
        return;
      }

      const id = data?.id;

      updateProductOptionMutation.mutate({
        id: id as string,
        data: values,
        storeId: store?.id as string,
      });
    },
    [createProductOptionMutation, data, store?.id, updateProductOptionMutation]
  );

  useEffect(() => {
    if (data && open) {
      reset({
        ...data,
        price: (data?.price || 0) / 100,
        onlinePrice: (data?.onlinePrice || 0) / 100,
      });
    }
  }, [data, open, reset]);

  useEffect(() => {
    if (product?.id && open) {
      setValue("productId", product?.id);
    }
  }, [product?.id, setValue, open]);

  return (
    <Modal
      open={open}
      title={data ? "Update product option" : "Add product option"}
      okText="Save"
      onCancel={onClose}
      onOk={() => submitRef?.current?.click()}
      confirmLoading={
        createProductOptionMutation.isPending ||
        updateProductOptionMutation.isPending
      }
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          <div className="grid">
            <Typography.Text strong>
              Product<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="productId"
              rules={{
                validate: (e) => {
                  if (!e) {
                    return "This field is required";
                  }
                },
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Select
                    {...field}
                    disabled={!!product}
                    className="w-full"
                    placeholder="Product"
                    showSearch
                    filterOption={false}
                    options={products?.data?.map((product) => {
                      return {
                        ...product,
                        label: product?.name,
                        title: product?.name,
                        value: product?.id,
                      };
                    })}
                    onSearch={searchProductDebounce}
                    onChange={(value, options: any) => {
                      setValue("product", options);
                      field.onChange(value);
                    }}
                    status={error && "error"}
                  />
                  <ErrorText message={error?.message} />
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
              name="variantId"
              rules={{
                validate: (e) => {
                  if (!e) {
                    return "This field is required";
                  }
                },
              }}
              render={({ field, fieldState: { error } }) => (
                <>
                  <Select
                    {...field}
                    className="w-full"
                    showSearch
                    filterOption={false}
                    onSearch={searchAttributeDebounceCallback}
                    placeholder="Variant"
                    options={attributes?.data
                      ?.filter((item) => item?.variants?.length)
                      ?.map((attribute) => {
                        return {
                          label: `${attribute?.name}${
                            attribute?.unit ? ` (${attribute?.unit}) ` : ""
                          }`,
                          options: attribute?.variants?.map((variant) => {
                            return {
                              ...variant,
                              key: variant?.id,
                              label: `${variant?.value} ${
                                attribute?.unit ? ` (${attribute?.unit}) ` : ""
                              }`,
                              value: variant?.id,
                              attribute: attribute,
                            };
                          }),
                        };
                      })}
                    onChange={(value) => {
                      field.onChange(value);
                    }}
                    loading={attributesLoading}
                    notFoundContent={
                      attributesLoading ? (
                        <div className="flex justify-center">
                          <Spin />
                        </div>
                      ) : (
                        <Empty
                          description={
                            <Typography.Text>
                              No data.{" "}
                              <Link to="/$slug/sales/variants" target="_blank">
                                Let create
                              </Link>
                            </Typography.Text>
                          }
                        />
                      )
                    }
                    status={error && "error"}
                  />

                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>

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
              render={({ field, fieldState: { error } }) => (
                <>
                  <InputNumber
                    {...field}
                    disabled={watchedValues?.isDefault}
                    className="w-full"
                    min={0}
                    placeholder="Price"
                    suffix={store?.setting?.currency}
                    status={error && "error"}
                  />
                  <ErrorText message={error?.message} />
                </>
              )}
            />
          </div>

          <div className="grid">
            <Typography.Text strong>Online price</Typography.Text>
            <Controller
              control={control}
              name="onlinePrice"
              render={({ field }) => (
                <>
                  <InputNumber
                    {...field}
                    disabled={watchedValues?.isDefault}
                    suffix={store?.setting?.currency}
                    className="w-full"
                    min={0}
                    placeholder="Online price"
                  />
                </>
              )}
            />
          </div>

          <div className="grid">
            <Typography.Text strong>Description:</Typography.Text>
            <Controller
              control={control}
              name="description"
              render={({ field }) => (
                <>
                  <Input.TextArea
                    {...field}
                    className="w-full"
                    placeholder="Description"
                  />
                </>
              )}
            />
          </div>

          <div className="flex gap-2">
            <Typography.Text strong>Default:</Typography.Text>
            <Controller
              control={control}
              name="isDefault"
              render={({ field }) => (
                <>
                  <Switch
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      setValue("price", round((product?.price || 0) / 100, 2));
                      setValue(
                        "onlinePrice",
                        round((product?.onlinePrice || 0) / 100, 2)
                      );
                    }}
                  />
                </>
              )}
            />
          </div>
        </div>

        <button hidden ref={submitRef} />
      </form>
    </Modal>
  );
};

export default CreateProductOptionModal;
