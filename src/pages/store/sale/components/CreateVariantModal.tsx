import { useGetAttributesQuery } from "@/hooks/sale";
import { IAttribute } from "@/services/sale/attribute/attribute.type";
import { createVariant } from "@/services/sale/variant/variant.api";
import { IVariant } from "@/services/sale/variant/variant.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Empty, Input, message, Modal, Select, Spin, Typography } from "antd";
import { FC, useCallback, useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";
import { useDebounceCallback } from "usehooks-ts";

interface CreateVariantModalProps {
  open?: boolean;
  attribute?: Partial<IAttribute>;
  onClose?: () => void;
  onSuccess?: (values?: any) => void;
}

const CreateVariantModal: FC<CreateVariantModalProps> = ({
  open,
  attribute,
  onClose,
  onSuccess,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<IVariant>();

  const submitRef = useRef<HTMLButtonElement>(null);

  const [searchAttribute, setSearchAttribute] = useState(attribute?.name);
  const searchAttributeDebounce = useDebounceCallback(setSearchAttribute, 800);

  const { data: attributes, isLoading: isLoadingAttributes } =
    useGetAttributesQuery(
      {
        storeId: store?.id,
        search: searchAttribute,
      },
      {
        refetchOnWindowFocus: false,
        enabled: !!store?.id,
      }
    );

  const createVariantMutation = useMutation({
    mutationFn: createVariant,
    onSuccess(values) {
      message.success("Create variant successfully");
      reset();
      onSuccess?.(values);
    },
    onError(error: any) {
      message.error(error?.response?.data?.message || "Create variant failed");
    },
  });

  const onSubmit = useCallback(
    (payload?: any) => {
      createVariantMutation.mutate({
        data: payload,
        storeId: store?.id,
      });
    },
    [createVariantMutation, store]
  );

  useEffect(() => {
    if (open && attribute) {
      setValue("attribute.id", attribute?.id);
    }
  }, [open, attribute, setValue]);

  return (
    <Modal
      title={"Create Variant"}
      open={open}
      onCancel={() => {
        reset();
        onClose?.();
      }}
      onOk={() => submitRef?.current?.click()}
      okText="Save"
      confirmLoading={createVariantMutation.isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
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
                    disabled={!!attribute}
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
                        <div className="flex justify-center">
                          {" "}
                          <Spin />
                        </div>
                      ) : (
                        <Empty
                          description={
                            <Typography.Text>
                              No data.{" "}
                              <Link to="/$slug/sales/at" target="_blank">
                                Let create
                              </Link>
                            </Typography.Text>
                          }
                        />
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
              Value<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="value"
              rules={{
                validate: (e) => {
                  if (!e) return "This field is required";
                },
              }}
              render={({ field }) => (
                <>
                  <Input
                    {...field}
                    placeholder="Variant value"
                    status={errors?.value ? "error" : undefined}
                  />
                  {errors?.value?.message && (
                    <span className="text-red-500 text-xs">
                      {errors?.value?.message as string}
                    </span>
                  )}
                </>
              )}
            />
          </div>
        </div>

        <button
          ref={submitRef}
          type="submit"
          className="hidden"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleSubmit(onSubmit)();
          }}
        />
      </form>
    </Modal>
  );
};

export default CreateVariantModal;
