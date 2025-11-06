import ErrorText from "@/components/helpers/ErrorText";
import { createRefund } from "@/services/finance/refund/refund.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import { message, Modal, Select, Typography } from "antd";
import { FC, useCallback, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface CreateRefundModalProps {
  open?: boolean;
  transactionCode?: string;
  onClose?: () => void;
  onSuccess?: () => void;
}

const CreateRefundModal: FC<CreateRefundModalProps> = ({
  open,
  transactionCode,
  onClose,
  onSuccess,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const { control, handleSubmit, reset } = useForm();
  const submitRef = useRef<HTMLButtonElement>(null);

  const createRefundMutation = useMutation({
    mutationFn: createRefund,
    onSuccess() {
      message.success("Create refund successfully");
      reset();
      onSuccess?.();
    },
    onError(error: any) {
      message.error(error?.response?.data?.message || "Create refund failed");
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      createRefundMutation.mutate({
        options: {
          storeId: store?.id,
        },
        payload: {
          transactionCode,
          ...values,
        },
      });
    },
    [createRefundMutation, store?.id, transactionCode]
  );

  return (
    <Modal
      open={open}
      title="Create Refund"
      okText="Create"
      confirmLoading={createRefundMutation.isPending}
      onCancel={onClose}
      onOk={() => submitRef?.current?.click()}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-1">
          <Typography.Text strong>
            Reason<span className="text-red-500">*</span>
          </Typography.Text>
          <Controller
            control={control}
            name="reason"
            render={({ field, fieldState: { error } }) => (
              <>
                <Select
                  {...field}
                  placeholder="Enter refund reason"
                  options={[
                    {
                      value: "duplicate",
                      label: "Duplicate transaction",
                    },
                    {
                      value: "fraudulent",
                      label: "Fraudulent transaction",
                    },
                    {
                      value: "requested_by_customer",
                      label: "Requested by customer",
                    },
                  ]}
                  status={error && "error"}
                />
                <ErrorText message={error?.message} />
              </>
            )}
          />
        </div>

        <button ref={submitRef} hidden />
      </form>
    </Modal>
  );
};

export default CreateRefundModal;
