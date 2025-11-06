import ErrorText from "@/components/helpers/ErrorText";
import { createAttribute } from "@/services/sale/attribute/attribute.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import { Input, message, Modal, Select, Typography } from "antd";
import { FC, useCallback, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface CreateAttributeModalProps {
  open?: boolean;
  onClose?: () => void;
  onSuccess?: (values?: any) => void;
}

const CreateAttributeModal: FC<CreateAttributeModalProps> = ({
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
  } = useForm();

  const submitRef = useRef<HTMLButtonElement>(null);

  const createAttributeMutation = useMutation({
    mutationFn: createAttribute,
    onSuccess() {
      message.success("Create attribute successfully");
      reset();
      onSuccess?.();
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Create attribute failed"
      );
    },
  });

  const onSubmit = useCallback(
    (payload?: any) => {
      createAttributeMutation.mutate({
        ...payload,
        storeId: store?.id,
      });
    },
    [createAttributeMutation, store?.id]
  );

  return (
    <Modal
      title="Create attribute"
      open={open}
      onCancel={onClose}
      onOk={() => submitRef?.current?.click()}
      okText="Save"
      confirmLoading={createAttributeMutation.isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          <div className="grid">
            <Typography.Text strong>
              Name<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="name"
              rules={{
                validate: (e) => {
                  if (!e) return "This field is required";
                },
              }}
              render={({ field }) => (
                <>
                  <Input {...field} placeholder="Attribute name" />
                  {errors?.name?.message && (
                    <span className="text-red-500 text-xs">
                      {errors?.name?.message as string}
                    </span>
                  )}
                </>
              )}
            />
          </div>

          <div className="grid">
            <Typography.Text strong>
              Type<span className="text-red-500">*</span>
            </Typography.Text>
            <Controller
              control={control}
              name="type"
              defaultValue={"SINGLE"}
              render={({ field }) => {
                return (
                  <>
                    <Select
                      {...field}
                      placeholder="Select status"
                      options={[
                        {
                          label: "Single ",
                          value: "SINGLE",
                        },
                        {
                          label: "Multiple ",
                          value: "MULTIPLE",
                        },
                      ]}
                    />
                    <ErrorText message={errors?.type?.message as string} />
                  </>
                );
              }}
            />
          </div>

          <div className="grid">
            <Typography.Text strong>Unit</Typography.Text>
            <Controller
              control={control}
              name="unit"
              render={({ field }) => (
                <>
                  <Input {...field} placeholder="Attribute unit" />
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

export default CreateAttributeModal;
