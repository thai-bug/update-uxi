import ErrorText from "@/components/helpers/ErrorText";
import { useGetPayInMethodsQuery } from "@/hooks/finance";
import { createVirtualAccount } from "@/services/finance/wallet/wallet.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import { message, Modal, Select, Typography } from "antd";
import { FC, useCallback, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface CreateVirtualAccountModalProps {
  open?: boolean;
  wallet?: any;
  onClose?: () => void;
  onSuccess?: () => void;
}

const CreateVirtualAccountModal: FC<CreateVirtualAccountModalProps> = ({
  open,
  wallet,
  onClose,
  onSuccess,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  }: any = useForm();

  const submitRef = useRef<HTMLButtonElement>(null);

  const { data } = useGetPayInMethodsQuery(
    {
      country: wallet?.country,
      currency: wallet?.currency,
    },
    {
      enabled: !!wallet,
    }
  );

  const createVirtualAccountMutation = useMutation({
    mutationKey: ["create-virtual-account"],
    mutationFn: createVirtualAccount,
    onSuccess() {
      reset();
      onSuccess?.();
      message.success("Create virtual account successfully");
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Create virtual account failed"
      );
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      createVirtualAccountMutation.mutate({
        data: { code: wallet?.code, payInMethod: values.payInMethod },
        options: { storeId: store?.id },
      });
    },
    [createVirtualAccountMutation, store?.id, wallet?.code]
  );

  return (
    <Modal
      open={open}
      title="Create Virtual Account"
      okText="Create"
      onCancel={() => {
        onClose?.();
        reset();
      }}
      onOk={() => {
        submitRef?.current?.click();
      }}
      confirmLoading={createVirtualAccountMutation.isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          <div className="grid">
            <Typography.Text>Pay In Method</Typography.Text>
            <Controller
              control={control}
              name="payInMethod"
              rules={{ required: "This field is required" }}
              render={({ field }) => (
                <>
                  <Select
                    {...field}
                    placeholder="Select pay in method"
                    options={data?.map((item: any) => ({
                      label: item.description,
                      value: item.name,
                    }))}
                    status={errors?.payInMethod && "error"}
                  />
                  <ErrorText message={errors?.payInMethod?.message} />
                </>
              )}
            />
          </div>
        </div>

        <button ref={submitRef} hidden />
      </form>
    </Modal>
  );
};

export default CreateVirtualAccountModal;
