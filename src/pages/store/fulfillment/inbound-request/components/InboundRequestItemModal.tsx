import { useGetModelsQuery } from "@/hooks/sale";
import {
  createInboundRequestItem,
  updateInboundRequestItem,
} from "@/services/fulfillment/inbound-requests/inbound-request.api";
import {
  IInboundRequest,
  IInboundRequestItem,
} from "@/services/fulfillment/inbound-requests/inbound-request.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import { InputNumber, message, Modal, Select, Typography } from "antd";
import { FC, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";
import { useDebounceCallback } from "usehooks-ts";

interface InboundRequestItemModalProps {
  inboundRequest?: IInboundRequest;
  data?: IInboundRequestItem;
  open?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
  isAddable?: boolean;
  isEditable?: boolean;
}

const InboundRequestItemModal: FC<InboundRequestItemModalProps> = ({
  inboundRequest,
  data,
  open,
  onClose,
  onSuccess,
  isAddable,
  isEditable,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<Partial<IInboundRequestItem>>();

  const submitRef = useRef<any>();

  const [searchModel, setSearchModel] = useState("");
  const searchModelDebounceCallback = useDebounceCallback(setSearchModel, 800);

  const { data: models } = useGetModelsQuery(
    {
      storeSlug: store?.slug,
      search: searchModel,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.slug && open,
    }
  );

  const title = useMemo(() => {
    if (isEditable && !!data?.id) {
      return `Edit inbound request item ${data?.model?.name}`;
    }

    if (isAddable) {
      return `Add inbound request item`;
    }

    return "Inbound request item detail";
  }, [data, isAddable, isEditable]);

  const isModifiable = useMemo(() => {
    return isEditable || isAddable;
  }, [isAddable, isEditable]);

  const createItemMutation = useMutation({
    mutationFn: createInboundRequestItem,
    onSuccess: () => {
      message.success("Create inbound request item successfully");
      onSuccess?.();
    },
    onError(error: any) {
      message.error(
        error.response?.data?.message || "Create inbound request item failed"
      );
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: updateInboundRequestItem,
    onSuccess: () => {
      message.success("Update inbound request item successfully");
      onSuccess?.();
    },
    onError(error: any) {
      message.error(
        error.response?.data?.message || "Update inbound request item failed"
      );
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      if (!isModifiable) {
        return;
      }

      if (isEditable && !!data?.id) {
        updateItemMutation.mutate({
          id: data?.id as string,
          data: {
            inboundRequestCode: inboundRequest?.code as string,
            expectedQuantity: values.expectedQuantity,
            modelId: values.modelId,
          },
          option: {
            storeSlug: store?.slug as string,
          },
        });
        return;
      }
      createItemMutation.mutate({
        ...values,
        inboundRequestCode: inboundRequest?.code,
        storeSlug: store?.slug,
      });
    },
    [
      isModifiable,
      isEditable,
      data,
      createItemMutation,
      inboundRequest?.code,
      store?.slug,
      updateItemMutation,
    ]
  );

  useEffect(() => {
    if (!data) {
      return;
    }

    reset({
      modelId: data?.modelId,
      expectedQuantity: data?.expectedQuantity,
    });
  }, [data, reset]);

  return (
    <Modal
      title={title}
      open={open}
      onCancel={onClose}
      okText="Save"
      onOk={() => submitRef?.current?.click()}
      confirmLoading={
        createItemMutation.isPending || updateItemMutation.isPending
      }
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          <div className="flex gap-2 flex-col ">
            <Typography className="font-semibold">Model: </Typography>
            <Controller
              control={control}
              name="modelId"
              rules={{
                validate: (e) => {
                  return !e ? "This field is required" : undefined;
                },
              }}
              render={({ field }) => (
                <>
                  <Select
                    {...field}
                    className="w-full"
                    showSearch
                    placeholder="Select a model"
                    optionFilterProp="children"
                    filterOption={false}
                    onSearch={searchModelDebounceCallback}
                    options={
                      models?.data?.map((item) => ({
                        value: item?.id,
                        label: item?.name,
                      })) || []
                    }
                    status={errors?.modelId && "error"}
                  />
                  {errors?.modelId && (
                    <div className="text-red-500">
                      {errors?.modelId?.message}
                    </div>
                  )}
                </>
              )}
            />
          </div>

          <div className="flex gap-2 flex-col ">
            <Typography className="font-semibold">
              Expected Quantity:{" "}
            </Typography>
            <Controller
              control={control}
              name="expectedQuantity"
              rules={{
                validate: (e) => {
                  return !e ? "This field is required" : undefined;
                },
              }}
              render={({ field }) => (
                <>
                  <InputNumber
                    controls={false}
                    {...field}
                    className="w-full"
                    placeholder="Quantity item"
                    min={1}
                    status={errors?.expectedQuantity && "error"}
                  />
                  {errors?.expectedQuantity && (
                    <div className="text-red-500">
                      {errors?.expectedQuantity?.message}
                    </div>
                  )}
                </>
              )}
            />
          </div>
        </div>

        <button ref={submitRef} type="submit" className="hidden" />
      </form>
    </Modal>
  );
};

export default InboundRequestItemModal;
