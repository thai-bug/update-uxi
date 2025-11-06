import { integrateStore, removeIntegration } from "@/services/store/store.api";
import { useMutation } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { Button, Input, message, Modal, Typography } from "antd";
import { FC, useCallback, useRef } from "react";
import { Controller, useForm } from "react-hook-form";

interface ShopifyIntegrationModalProps {
  open?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
  isIntegrated?: boolean;
  integrationId?: string;
}

const ShopifyIntegrationModal: FC<ShopifyIntegrationModalProps> = ({
  open,
  onClose,
  onSuccess,
  isIntegrated,
  integrationId,
}) => {
  const { slug } = useParams({
    from: "/_authenticated/$slug/integrations/",
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<any>();

  const submitRef = useRef<any>();

  const integrateMutation = useMutation({
    mutationFn: integrateStore,
    onSuccess() {
      message.success("Integrate successfully");
      onSuccess?.();
      reset();
    },
    onError(error: any) {
      message.error(error?.response?.data?.message || "Integrate failed");
    },
  });

  const disconnectIntegrationMutation = useMutation({
    mutationFn: removeIntegration,
    onSuccess() {
      message.success("Disconnect successfully");
      onSuccess?.();
      reset();
    },
    onError(error: any) {
      message.error(error?.response?.data?.message || "Disconnect failed");
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      integrateMutation.mutate({
        ...values,
        platform: "SHOPIFY",
        storeSlug: slug,
      });
    },
    [integrateMutation, slug]
  );

  return (
    <Modal
      open={open}
      onCancel={() => {
        onClose?.();
        reset();
      }}
      title="Integration Shopify"
      okText={"Save"}
      onOk={() => submitRef?.current?.click()}
      confirmLoading={integrateMutation.isPending}
      footer={
        isIntegrated
          ? [
              <Button
                danger
                onClick={() => {
                  disconnectIntegrationMutation.mutate({ integrationId });
                }}
                loading={disconnectIntegrationMutation.isPending}
              >
                Disconnect
              </Button>,
            ]
          : [
              <Button
                onClick={() => {
                  onClose?.();
                  reset();
                }}
              >
                Cancel
              </Button>,
              <Button
                onClick={() => submitRef?.current?.click()}
                type="primary"
                loading={integrateMutation.isPending}
              >
                Save
              </Button>,
            ]
      }
    >
      {isIntegrated && (
        <>
          <Typography.Text>You have already integrated Shopify</Typography.Text>
        </>
      )}
      {!isIntegrated && (
        <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
          <div className="grid gap-2">
            <div>
              <Typography.Text>Shopify Store name</Typography.Text>
              <Controller
                control={control}
                name="metadata.storeName"
                rules={{
                  validate: (value) => {
                    if (!value) {
                      return "This field is required";
                    }

                    return;
                  },
                }}
                render={({ field }) => (
                  <Input
                    {...field}
                    placeholder="Enter Shopify store name"
                    status={errors?.["metadata.storeName"] && "error"}
                  />
                )}
              />
            </div>

            <div>
              <Typography.Text>Access Token</Typography.Text>
              <Controller
                control={control}
                name="accessToken"
                rules={{
                  validate: (value) => {
                    if (!value) {
                      return "This field is required";
                    }

                    return;
                  },
                }}
                render={({ field }) => (
                  <Input.Password
                    {...field}
                    placeholder="Enter access token"
                    status={errors?.accessToken && "error"}
                  />
                )}
              />
            </div>

            <div>
              <Typography.Text>Secret Key</Typography.Text>
              <Controller
                control={control}
                name="metadata.secretKey"
                rules={{
                  validate: (value) => {
                    if (!value) {
                      return "This field is required";
                    }

                    return;
                  },
                }}
                render={({ field }) => (
                  <Input.Password
                    {...field}
                    placeholder="Enter secret key"
                    status={errors?.["metadata.secretKey"] && "error"}
                  />
                )}
              />
            </div>
          </div>

          <button className="hidden" ref={submitRef} />
        </form>
      )}
    </Modal>
  );
};

export default ShopifyIntegrationModal;
