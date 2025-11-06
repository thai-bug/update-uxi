import { createAPIKey } from "@/services/store/store.api";
import { httpsUriRegex } from "@/utils/string";
import { InfoCircleOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Divider, Input, message, Modal, Typography } from "antd";
import { FC, useCallback, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";

interface CreateAPIKeyModalProps {
  open?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
  storeId: string;
}

const CreateAPIKeyModal: FC<CreateAPIKeyModalProps> = ({
  open,
  onClose,
  storeId,
  onSuccess,
}) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<{
    webhookUrl: string;
  }>();

  const submitRef = useRef<HTMLButtonElement>(null);

  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);

  const createAPIKeyMutation = useMutation({
    mutationFn: createAPIKey,
    onSuccess: (value: any) => {
      message.success("Create api key successfully");
      setIsSuccess(true);
      setResult(value);
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || "Create api key failed");
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      createAPIKeyMutation.mutate({
        ...values,
        storeId,
      });
    },
    [createAPIKeyMutation, storeId]
  );

  return (
    <Modal
      width={600}
      open={open}
      confirmLoading={createAPIKeyMutation.isPending}
      onCancel={() => {
        if (isSuccess) {
          onSuccess?.();
        } else onClose?.();

        setIsSuccess(false);
        reset();
      }}
      onOk={() => submitRef?.current?.click()}
      title="Create API Key"
      okText="Create"
      okButtonProps={{
        disabled: isSuccess,
      }}
      cancelText="Cancel"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          <Typography.Text strong>WebhookURL</Typography.Text>
          <Controller
            name="webhookUrl"
            control={control}
            rules={{
              validate: (e) => {
                if (!e) {
                  return "This field is required";
                }
                if (!httpsUriRegex.test(e)) {
                  return "Invalid url";
                }
              },
            }}
            render={({ field }) => (
              <>
                <Input {...field} placeholder="Enter webhook url" />
                {errors["webhookUrl"]?.message && (
                  <span className="text-red-500 text-xs">
                    {errors["webhookUrl"]?.message}
                  </span>
                )}
              </>
            )}
          />
        </div>

        <button className="hidden" ref={submitRef} />
      </form>

      {isSuccess && !!result && (
        <>
          <Divider />
          <div className="grid gap">
            <Typography.Text strong>API Key</Typography.Text>
            <Typography.Text copyable>{result?.apiKey}</Typography.Text>
          </div>

          <div className="grid gap">
            <Typography.Text strong>Secret Key</Typography.Text>
            <Typography.Text copyable>{result?.apiSecret}</Typography.Text>
          </div>

          <div className="grid gap my-2">
            <InfoCircleOutlined />
            <Typography.Text italic strong>
              Please save your secret key to a secure place. It will not be
              shown again.
            </Typography.Text>
          </div>
        </>
      )}
    </Modal>
  );
};

export default CreateAPIKeyModal;
