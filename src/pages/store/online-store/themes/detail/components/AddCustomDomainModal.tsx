import ErrorText from "@/components/helpers/ErrorText";
import { verifyDomain } from "@/services/sdui/template.api";
import { CurrentStoreState } from "@/services/store/store.state";
import { useMutation } from "@tanstack/react-query";
import { Input, message, Modal, Typography } from "antd";
import { get } from "lodash";
import { FC, useCallback, useEffect, useMemo, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface AddCustomDomainModalProps {
  theme?: any;
  open?: boolean;
  selectedDomain?: string;
  domains?: any[];
  onClose?: () => void;
  onSuccess?: () => void;
}

const AddCustomDomainModal: FC<AddCustomDomainModalProps> = ({
  theme,
  open,
  selectedDomain,
  domains,
  onClose,
  onSuccess,
}) => {
  const store = useRecoilValue(CurrentStoreState);
  const { control, handleSubmit, reset, setValue } = useForm();
  // const watchedValues = watch();
  const submitRef = useRef<any>();

  const monmiSubdomain = useMemo(() => {
    return domains?.find((domain) => {
      return get(domain, "customDomain.name")?.includes("onmonmi.com");
    });
  }, [domains]);

  // const addCustomDomainMutation = useMutation({
  //   mutationFn: addCustomDomain,
  //   onSuccess: () => {
  //     message.success("Add custom domain successfully");
  //     onSuccess?.();
  //     reset();
  //   },
  //   onError: (error: any) => {
  //     message.error(
  //       error?.response?.data?.message || "Add custom domain failed"
  //     );
  //   },
  // });

  const verifyDomainMutation = useMutation({
    mutationFn: verifyDomain,
    onSuccess() {
      reset();
      onSuccess?.();
      message.success("Add custom domain successfully");
      // addCustomDomainMutation.mutate({
      //   code: theme?.code,
      //   payload: watchedValues,
      //   options: {
      //     storeId: store?.id,
      //   },
      // });
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.message || "Verify domain failed");
    },
  });

  const onSubmit = useCallback(
    (values: any) => {
      verifyDomainMutation.mutate({
        code: theme?.code,
        payload: values,
        options: {
          storeId: store?.id,
        },
      });
    },
    [store?.id, theme?.code, verifyDomainMutation]
  );

  useEffect(() => {
    if (selectedDomain) {
      setValue("domain", selectedDomain);
    }
  }, [selectedDomain, setValue]);

  return (
    <Modal
      title="Add custom domain"
      open={open}
      okText="Save"
      onCancel={onClose}
      onOk={() => submitRef?.current?.click()}
      confirmLoading={verifyDomainMutation.isPending}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <Controller
          control={control}
          name="domain"
          rules={{
            required: "This field is required",
            validate: (e) => {
              if (!e) {
                return;
              }
              const domainRegex = new RegExp(
                `^(?=.{1,253}$)(?:a-zA-Z0-9?.)+a-zA-Z0-9?$`
              );
              if (!domainRegex.test) {
                return "Invalid domain";
              }

              return;
            },
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Input
                {...field}
                placeholder="Domain"
                style={{ marginBottom: 10 }}
              />

              <ErrorText message={error?.message?.toString()} />

              <div className="">
                <p className="font-semibold">Domain rules</p>
                <ul className="list-disc pl-5 mt-2 space-y-1 text-sm ">
                  <li>
                    Add a CNAME record for WWW pointing to onmonmi.cloud
                    <blockquote className="relative p-4 my-2 border-l-4 border-gray-300 bg-gray-50 rounded-lg shadow-md">
                      <Typography.Text copyable>
                        {monmiSubdomain?.customDomain?.name}
                      </Typography.Text>
                    </blockquote>
                  </li>
                  <li>
                    Add an ANAME or ALIAS record pointing to{" "}
                    <blockquote className="relative p-4 my-2 border-l-4 border-gray-300 bg-gray-50 rounded-lg shadow-md">
                      <Typography.Text copyable>
                        {monmiSubdomain?.customDomain?.name}
                      </Typography.Text>
                    </blockquote>
                  </li>
                </ul>
              </div>
            </>
          )}
        />
        <button type="submit" ref={submitRef} hidden />
      </form>
    </Modal>
  );
};

export default AddCustomDomainModal;
