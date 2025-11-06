import {
  createConversation,
  getContacts,
} from "@/services/contact-center/contact-center.api";
import { IContactConversation } from "@/services/contact-center/contact-center.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Input, message, Modal, Select, Typography } from "antd";
import { FC, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface ModifyConversationModalProps {
  open: boolean;
  onClose: () => void;
  onOk: () => void;
  selectedConversation?: IContactConversation;
}

const ModifyConversationModal: FC<ModifyConversationModalProps> = ({
  open,
  onClose,
  onOk,
  selectedConversation,
}) => {
  const store = useRecoilValue(CurrentStoreState);
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<{
    phoneNumber: string;
    contactId: string;
    name: string;
  }>();

  const submitRef = useRef<HTMLButtonElement>(null);

  const { data: contacts } = useQuery({
    queryKey: ["contacts", store?.slug],
    queryFn: () =>
      getContacts({
        storeSlug: store?.slug,
      }),
    enabled: !!store?.slug && !!open,
  });

  const createConversationMutate = useMutation({
    mutationFn: createConversation,
    onSuccess: () => {
      message.success({
        content: "Create conversation successfully",
      });
      reset();
      onOk();
    },
    onError: (e: any) => {
      message.error({
        content: e?.response?.data?.message || "Create conversation failed",
      });
    },
  });

  const onSubmit = (data: any) => {
    let { phoneNumber } = data;
    if (phoneNumber?.charAt(0) === "0") {
      phoneNumber = phoneNumber?.substr(1);
    }

    createConversationMutate.mutate({
      ...data,
      phoneNumber: `+61${phoneNumber}`,
      storeSlug: store?.slug,
    });
  };

  return (
    <Modal
      open={open}
      onOk={() => {
        submitRef?.current?.click();
      }}
      loading={createConversationMutate.isPending}
      onCancel={() => {
        reset();
        onClose();
      }}
      title={
        selectedConversation
          ? `Edit ${
              selectedConversation?.name || selectedConversation?.phoneNumber
            }`
          : "Add"
      }
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-2">
          <div>
            <Typography.Text>Contact</Typography.Text>
            <Controller
              control={control}
              name="contactId"
              rules={{ required: true }}
              render={({ field }) => (
                <Select
                  className="w-full"
                  {...field}
                  value={field.value}
                  options={contacts?.data?.map((item: any) => ({
                    label: item?.name || item?.phone,
                    value: item?.id,
                  }))}
                />
              )}
            />
            {errors && <span>{errors.contactId?.message}</span>}
          </div>

          <div>
            <Typography.Text>Name</Typography.Text>
            <Controller
              control={control}
              name="name"
              render={({ field }) => (
                <Input className="w-full" {...field} value={field.value} />
              )}
            />
            {errors && <span>{errors.name?.message}</span>}
          </div>

          <div>
            <Typography.Text>Phone number</Typography.Text>
            <Controller
              control={control}
              name="phoneNumber"
              rules={{ required: true }}
              render={({ field }) => (
                <Input
                  prefix="+61"
                  className="w-full"
                  {...field}
                  value={field.value}
                />
              )}
            />
            {errors && <span>{errors.phoneNumber?.message}</span>}
          </div>
        </div>
        <button className="hidden" ref={submitRef} />
      </form>
    </Modal>
  );
};

export default ModifyConversationModal;
