import ErrorText from "@/components/helpers/ErrorText";
import { createPage, updatePage } from "@/services/sdui/template.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { pathURLRegex } from "@/utils/regex";
import { useMutation } from "@tanstack/react-query";
import { Input, message, Modal } from "antd";
import React, { FC, useCallback, useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface CreatePageModalProps {
  open?: boolean;
  page?: any;
  templateCode?: string;
  editMode?: string;
  onClose?: () => void;
  onSuccess?: (e?: any) => void;
}

const CreatePageModal: FC<CreatePageModalProps> = ({
  open,
  page,
  editMode,
  templateCode,
  onClose,
  onSuccess,
}) => {
  const store = useRecoilValue(CurrentStoreState);
  const { control, handleSubmit, reset, setValue } = useForm<{
    name: string;
    url: string;
  }>();
  const submitRef = useRef<HTMLButtonElement>(null);

  const createPageMutate = useMutation({
    mutationFn: createPage,
    onSuccess: (data) => {
      message.success("Create page successfully");
      onSuccess?.(data);
    },
    onError: (e: any) => {
      message.error(e?.response?.data?.message || "Create page failed");
    },
  });

  const updatePageMutate = useMutation({
    mutationFn: updatePage,
    onSuccess: () => {
      message.success("Update page successfully");
      onSuccess?.();
    },
    onError: (e: any) => {
      message.error(e?.response?.data?.message || "Update page failed");
    },
  });

  const handleUpdate = useCallback(
    (data: any) => {
      updatePageMutate.mutate({
        payload: data,
        code: page?.code,
        options: {
          storeId: store?.id || "",
        },
      });
    },
    [page?.code, store?.id, updatePageMutate]
  );

  const handleCreate = useCallback(
    (data: any) => {
      createPageMutate.mutate({
        payload: {
          ...data,
          templateCode: templateCode,
        },
        options: {
          storeId: store?.id || "",
        },
      });
    },
    [createPageMutate, store?.id, templateCode]
  );

  const onSubmit = useCallback(
    (data: any) => {
      if (editMode === "create") {
        handleCreate({
          name: data.name,
          url: data.url,
          templateCode: templateCode,
          elements: [],
        });

        return;
      }
      handleUpdate({
        name: data.name,
        url: data.url,
        templateCode: templateCode,
      });
    },
    [editMode, handleCreate, handleUpdate, templateCode]
  );

  useEffect(() => {
    if (!page) {
      reset();
      return;
    }

    setValue("name", page?.name);
    setValue("url", page?.url);
  }, [page, reset, setValue]);

  return (
    <Modal
      open={open}
      onCancel={() => {
        reset();
        onClose?.();
      }}
      okText="Save"
      confirmLoading={createPageMutate.isPending}
      onOk={() => submitRef?.current?.click()}
      closable={true}
      title="Create Page"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-2">
          <div className="font-semibold text-gray-700 text-md">Name:</div>
          <Controller
            control={control}
            name="name"
            rules={{ required: true }}
            render={({ field, formState: { errors } }) => (
              <>
                <Input {...field} placeholder="Page name" value={field.value} />
                <ErrorText>{errors?.name?.message}</ErrorText>
              </>
            )}
          />
        </div>

        <div className="flex flex-col gap-2 mt-4">
          <div className="font-semibold text-gray-700 text-md">URL:</div>
          <Controller
            control={control}
            name="url"
            rules={{
              required: "This field is required",
              validate: (e) => {
                if (!e) {
                  return;
                }

                if (!pathURLRegex.test(e)) {
                  return `Invalid URL path!`;
                }

                return;
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <>
                <Input {...field} placeholder="Page url" value={field.value} />
                <ErrorText message={error?.message} />
                <div className="!text-gray-600">
                  Path conditions:
                  <ul className="list-disc pl-5 mt-2 space-y-1 text-sm !text-gray-500">
                    <li>
                      Must start with '/' (e.g., '/', '/products', '/products/
                      {"${id}"}')
                    </li>
                    <li>
                      Allowed: Root '/', static segments like '/home',
                      '/contact', nested like '/products/category/{"${id}"}'
                    </li>
                    <li>
                      Dynamic params like '${"${variable}"}' must be unique (no
                      duplicates like '{"${id}"}/${"${id}"}')
                    </li>
                    <li>
                      Segments: Alphanumeric with hyphens for static, or exactly
                      '{"${alphanumeric}"}' for dynamic
                    </li>
                    <li>
                      Excluded: Exactly '/checkout' or '/confirm-payment' (but
                      subpaths like '/checkout/something' are allowed if they
                      meet other rules)
                    </li>
                    <li>
                      No empty segments (e.g., '//' or '/products//nested')
                    </li>
                    <li>No invalid characters in segments (e.g., '!')</li>
                  </ul>
                </div>
              </>
            )}
          />
        </div>

        <button className="hidden" ref={submitRef} />
      </form>
    </Modal>
  );
};

export default CreatePageModal;
