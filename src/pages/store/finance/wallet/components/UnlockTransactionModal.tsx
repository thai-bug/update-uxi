// import CustomUpload from "@/components/helpers/CustomUpload";
import ErrorText from "@/components/helpers/ErrorText";
import { useGetShippingCargoCouriersQuery } from "@/hooks/shipping";
import { createUnlockTransaction } from "@/services/finance/wallet/wallet.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import { Input, message, Modal, Select, Typography } from "antd";
import { FC, useCallback, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";
// import { ulid } from "ulid";

interface UnlockTransactionModalProps {
  open?: boolean;
  data?: any;
  wallet?: any;
  onClose?: () => void;
  onSuccess?: () => void;
}

const UnlockTransactionModal: FC<UnlockTransactionModalProps> = ({
  open,
  data,
  onClose,
  onSuccess,
  wallet,
}) => {
  const store = useRecoilValue(CurrentStoreState);
  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
  } = useForm();
  const watchedValues = watch();

  const submitRef = useRef<HTMLButtonElement>(null);

  const invoiceURLRef = useRef<any[]>([]);

  const { data: couriers, isLoading } = useGetShippingCargoCouriersQuery({
    refetchOnWindowFocus: false,
  });

  const createUnlockTransactionMutation = useMutation({
    mutationKey: ["createUnlockTransaction"],
    mutationFn: createUnlockTransaction,
    onSuccess() {
      reset();
      onSuccess?.();
      invoiceURLRef.current = [];
      message.success("Create unlock transaction successfully");
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Create unlock transaction failed"
      );
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      createUnlockTransactionMutation.mutate({
        payload: {
          ...values,
          code: data?.code,
          walletCode: wallet?.code as string,
        },
        options: {
          storeId: store?.id,
        },
      });
    },
    [createUnlockTransactionMutation, data?.code, store?.id, wallet?.code]
  );

  return (
    <Modal
      title="Create unlock transaction request"
      open={open}
      onCancel={() => {
        onClose?.();
        reset();
      }}
      okText="Submit"
      onOk={() => submitRef?.current?.click()}
      confirmLoading={createUnlockTransactionMutation.isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          <div className="grid">
            <Typography.Text strong>Type:</Typography.Text>
            <Controller
              control={control}
              name="submitType"
              rules={{
                required: "This field is required",
              }}
              render={({ field }) => (
                <>
                  <Select
                    {...field}
                    placeholder="Type of request"
                    options={[
                      { label: "Cargo", value: "cargo" },
                      // { label: "Online invoice", value: "online-invoice" },
                    ]}
                  />
                  <ErrorText message={errors.submitType?.message?.toString()} />
                </>
              )}
            />
          </div>
          {/* {watchedValues?.submitType === "online-invoice" && (
            <div className="grid">
              <Typography.Text strong>Invoice file</Typography.Text>

              <Controller
                control={control}
                rules={{
                  required: "This field is required",
                }}
                name={"invoiceURL"}
                render={({ field }) => (
                  <>
                    <CustomUpload
                      uploadCallback={uploadImage}
                      fileName="invoice"
                      accept="image/*, application/pdf"
                      onUploaded={(e) => {
                        field.onChange(e.url);
                        invoiceURLRef.current = [
                          {
                            originFileObj: {
                              uid: ulid(),
                              url: e.url,
                              type: e.type,
                            },
                            thumbUrl: e.url,
                          },
                        ];
                      }}
                      maxCount={1}
                      onRemove={() => {
                        field.onChange("");
                        invoiceURLRef.current = [];
                      }}
                      filesList={invoiceURLRef?.current?.filter((item) => {
                        return !!item?.originFileObj?.uid;
                      })}
                    />
                    <ErrorText
                      message={errors?.invoiceURL?.message?.toString()}
                    />
                  </>
                )}
              />
            </div>
          )} */}

          {watchedValues?.submitType === "cargo" && (
            <>
              <div className="grid">
                <Typography.Text strong>Courier</Typography.Text>
                <Controller
                  control={control}
                  name="courier"
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Select
                        {...field}
                        placeholder="Select cargo code"
                        className="w-full"
                        options={(couriers || [])?.map((item: any) => {
                          return {
                            ...item,
                            label: item.courier_name,
                            value: item.courier_code,
                          };
                        })}
                        showSearch
                        onChange={(_, option) => {
                          field.onChange(option);
                        }}
                        loading={isLoading}
                        filterOption={(input, option) => {
                          return (option?.label?.toString() as string)
                            ?.toLowerCase()
                            ?.includes(input?.toLowerCase());
                        }}
                      />
                      <ErrorText
                        message={errors.courier?.message?.toString()}
                      />
                    </>
                  )}
                />
              </div>

              <div className="grid">
                <Typography.Text strong>
                  Courier Tracking Number
                </Typography.Text>
                <Controller
                  control={control}
                  name="courierTrackingCode"
                  rules={{
                    required: "This field is required",
                  }}
                  render={({ field }) => (
                    <>
                      <Input {...field} placeholder="Courier tracking number" />
                      <ErrorText
                        message={errors.courier?.message?.toString()}
                      />
                    </>
                  )}
                />
              </div>
            </>
          )}
        </div>

        <button hidden ref={submitRef} />
      </form>
    </Modal>
  );
};

export default UnlockTransactionModal;
