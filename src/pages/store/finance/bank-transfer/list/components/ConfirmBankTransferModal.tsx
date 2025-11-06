import ErrorText from "@/components/helpers/ErrorText";
import { confirm } from "@/services/finance/bank-transfer/bank-transfer.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import { Input, message, Modal, Typography } from "antd";
import { FC, useCallback, useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface ConfirmBankTransferProps {
  data?: any;
  onSuccess?: () => void;
  onClose?: () => void;
}

const ConfirmBankTransferModal: FC<ConfirmBankTransferProps> = ({
  data,
  onSuccess,
  onClose,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    reset,
  }: any = useForm();

  const submitRef = useRef<HTMLButtonElement>(null);

  const confirmBankTransferMutation = useMutation({
    mutationKey: ["confirmBankTransfer"],
    mutationFn: confirm,
    onSuccess() {
      message.success("Confirm transfer successfully");
      reset();
      onSuccess?.();
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Confirm transfer failed"
      );
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      confirmBankTransferMutation.mutate({
        payload: {
          code: data?.code,
          itemsString: values?.itemsString,
        },
        options: {
          storeId: store?.id,
        },
      });
    },
    [confirmBankTransferMutation, data?.code, store?.id]
  );

  useEffect(() => {
    if (!data) {
      return;
    }

    setValue("code", data?.code);
  }, [data, setValue]);

  return (
    <Modal
      title="Confirm transfer"
      open={!!data}
      onCancel={onClose}
      okText="Confirm"
      confirmLoading={confirmBankTransferMutation.isPending}
      onOk={() => submitRef?.current?.click()}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          <div>
            <Typography.Text strong>Code:</Typography.Text>
            <Controller
              control={control}
              name="code"
              render={({ field }) => <Input {...field} disabled />}
            />
          </div>

          <div>
            <Typography.Text strong>Items:</Typography.Text>
            <Controller
              control={control}
              name="itemsString"
              rules={{ required: "This field is required" }}
              render={({ field }) => (
                <>
                  <Input
                    {...field}
                    placeholder="Name of items. Each items splitted by comma"
                  />
                  <ErrorText>{errors?.itemsString?.message}</ErrorText>
                </>
              )}
            />
          </div>
        </div>

        <button ref={submitRef} type="submit" />
      </form>
    </Modal>
  );
};

export default ConfirmBankTransferModal;
