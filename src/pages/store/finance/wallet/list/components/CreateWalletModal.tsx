import ErrorText from "@/components/helpers/ErrorText";
import { createWallet } from "@/services/finance/wallet/wallet.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import { Input, message, Modal, Select, Typography } from "antd";
import { FC, useCallback, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface CreateWalletModalProps {
  open?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

const CreateWalletModal: FC<CreateWalletModalProps> = ({
  open,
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
  }: any = useForm();

  const submitRef = useRef<HTMLButtonElement>(null);

  const createWalletMutation = useMutation({
    mutationKey: ["createWallet"],
    mutationFn: createWallet,
    onSuccess() {
      reset();
      onSuccess?.();
      message.success("Create wallet successfully");
    },
    onError(error: any) {
      message.error(error?.response?.data?.message || "Create wallet failed");
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      createWalletMutation.mutate({
        ...values,
        storeId: store?.id as string,
      });
    },
    [createWalletMutation, store?.id]
  );

  return (
    <Modal
      title="Create wallet"
      open={open}
      onOk={() => submitRef?.current?.click()}
      onCancel={() => {
        onClose?.();
        reset();
      }}
      okText="Create"
      confirmLoading={createWalletMutation.isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
        <div className="grid gap-2">
          <div className="grid">
            <Typography.Text strong>Name</Typography.Text>
            <Controller
              control={control}
              name="name"
              rules={{
                required: "This field is required",
              }}
              render={({ field }) => (
                <>
                  <Input
                    {...field}
                    placeholder="Name of wallet"
                    status={errors?.name ? "error" : undefined}
                  />
                  <ErrorText>{errors?.name?.message}</ErrorText>
                </>
              )}
            />
          </div>

          <div className="grid">
            <Typography.Text strong>Currency</Typography.Text>
            <Controller
              control={control}
              name="currency"
              rules={{
                required: "This field is required",
              }}
              render={({ field }) => (
                <>
                  <Select
                    {...field}
                    placeholder="Currency of wallet"
                    options={[
                      {
                        label: "EUR",
                        value: "EUR",
                        country: "EU",
                      },
                      {
                        label: "NZD",
                        value: "NZD",
                        country: "NZ",
                      },
                      {
                        label: "AUD",
                        value: "AUD",
                        country: "AU",
                      },
                      {
                        label: "SGD",
                        value: "SGD",
                        country: "SG",
                      },
                    ]}
                    status={errors?.currency ? "error" : undefined}
                    onChange={(value, options: any) => {
                      field.onChange(value);

                      setValue("country", options?.country);
                    }}
                  />

                  <ErrorText>{errors?.currency?.message}</ErrorText>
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

export default CreateWalletModal;
