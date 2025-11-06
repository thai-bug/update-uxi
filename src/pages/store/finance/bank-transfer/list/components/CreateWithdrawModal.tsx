import ErrorText from "@/components/helpers/ErrorText";
import { createWithdraw } from "@/services/finance/withdraw/withdraw.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import { InputNumber, message, Modal, Typography } from "antd";
import { FC, useCallback, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface CreateWithdrawModalProps {
  open?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

const CreateWithdrawModal: FC<CreateWithdrawModalProps> = ({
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
  }: any = useForm();

  const submitRef = useRef<HTMLButtonElement>(null);

  const createWithMutation = useMutation({
    mutationKey: ["createWithdraw", store?.id],
    mutationFn: createWithdraw,
    onSuccess() {
      message.success("Create withdraw successfully");
      reset();
      onSuccess?.();
    },
    onError(error: any) {
      message.error(error?.response?.data?.message || "Create withdraw failed");
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      createWithMutation.mutate({
        payload: {
          ...values,
          amount: values?.amount * 100,
        },
        options: {
          storeId: store?.id,
        },
      });
    },
    [createWithMutation, store?.id]
  );

  return (
    <Modal
      title="Create withdraw"
      open={open}
      onCancel={() => {
        reset();
        onClose?.();
      }}
      onOk={() => submitRef?.current?.click()}
      okText="Create"
      confirmLoading={createWithMutation.isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-1">
          <Typography.Text strong>Amount:</Typography.Text>
          <Controller
            control={control}
            name="amount"
            rules={{
              required: "This field is required",
            }}
            defaultValue={1}
            render={({ field }) => (
              <>
                <InputNumber
                  {...field}
                  className="w-full"
                  placeholder="Enter amount"
                  controls={false}
                  min={1}
                  suffix={store?.setting?.currency || "AUD"}
                />
                <ErrorText message={errors?.amount?.message} />
              </>
            )}
          />
        </div>

        <button hidden ref={submitRef} type="submit" />
      </form>
    </Modal>
  );
};

export default CreateWithdrawModal;
