import { FC, useCallback, useEffect, useRef } from "react";
import { Input, message, Modal, Typography } from "antd";
import { Controller, useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { createContact } from "@/services/contact-center/contact-center.api";

interface ModifyContactModalProps {
  open: boolean;
  onClose: () => void;
  onOk: () => void;
  selectedContact?: any;
  selectedPhoneNumber?: any;
  slug: string;
}

const ModifyContactModal: FC<ModifyContactModalProps> = ({
  selectedContact,
  selectedPhoneNumber,
  open,
  onClose,
  onOk,
  slug,
}) => {
  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<{
    phoneNumber: string;
    name: string;
  }>();

  const submitRef = useRef<HTMLButtonElement>(null);

  const createContactMutate = useMutation({
    mutationFn: createContact,
    onSuccess: () => {
      message.success("Create contact successfully");
      reset();
      onOk();
    },
    onError: (e: any) => {
      message.error(e?.response?.data?.message || "Create contact failed");
    },
  });

  const onSubmit = useCallback((data: any) => {
    createContactMutate.mutate({
      ...data,
      storeSlug: store?.slug,
    });

    // createConversationMutate.mutate({
    //   ...data,
    //   phoneNumber: `+61${phoneNumber}`,
    //   storeSlug: store?.slug,
    // });
  }, []);

  useEffect(() => {
    setValue("phoneNumber", selectedPhoneNumber);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPhoneNumber]);

  return (
    <Modal
      title={
        selectedContact
          ? `Edit ${selectedContact?.name || selectedContact?.phoneNumber}`
          : "Add"
      }
      confirmLoading={createContactMutate.isPending}
      open={open}
      onOk={() => {
        submitRef?.current?.click();
      }}
      onCancel={() => {
        onClose();
        reset();
      }}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          <div>
            <Typography.Text>Phone number</Typography.Text>
            <Controller
              control={control}
              name="phoneNumber"
              rules={{ required: true }}
              render={({ field }) => (
                <Input
                  className="w-full"
                  {...field}
                  value={field.value}
                  disabled
                />
              )}
            />
            {errors && <span>{errors.phoneNumber?.message}</span>}
          </div>

          <div>
            <Typography.Text>Name</Typography.Text>
            <Controller
              control={control}
              name="name"
              rules={{ required: true }}
              render={({ field }) => (
                <Input className="w-full" {...field} value={field.value} />
              )}
            />
            {errors && <span>{errors.name?.message}</span>}
          </div>
        </div>
        <button className="hidden" ref={submitRef} />
      </form>
    </Modal>
  );
};

export default ModifyContactModal;
