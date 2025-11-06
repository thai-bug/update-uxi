import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { updateAttribute } from "@/services/sale/attribute/attribute.api";
import { IAttribute } from "@/services/sale/attribute/attribute.type";
import { IStore } from "@/services/store/store.type";
import { MERCHANT_STATUS } from "@/utils/enums";
import { SaveOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Button, Input, message, Select, Typography } from "antd";
import { pick } from "lodash";
import { FC, useCallback, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

interface UpdateAttributeGeneralInfoProps {
  store?: IStore;
  data?: Partial<IAttribute>;
}

const UpdateAttributeGeneralInfo: FC<UpdateAttributeGeneralInfoProps> = ({
  store,
  data,
}) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<Partial<IAttribute>>();

  const updateAttributeMutation = useMutation({
    mutationFn: updateAttribute,
    onSuccess() {
      message.success("Update attribute successfully");
    },
    onError(error: any) {
      message.error(
        error?.response?.data?.message || "Update attribute failed"
      );
    },
  });

  const onSubmit = useCallback(
    (values: Partial<IAttribute>) => {
      const payload = pick(values, ["name", "status", "type", "unit"]);

      updateAttributeMutation.mutate({
        id: data?.id,
        data: payload,
        storeId: store?.id,
      });
    },
    [data?.id, store?.id, updateAttributeMutation]
  );

  useEffect(() => {
    if (!data) {
      return;
    }

    reset(data);
  }, [reset, data]);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-2 md:grid-cols-2 place-items-start">
        <div className="grid gap-2 w-full">
          <div className="grid">
            <Typography.Text strong>Name</Typography.Text>
            <Controller
              control={control}
              name="name"
              render={({ field }) => {
                return (
                  <>
                    <Input
                      disabled
                      {...field}
                      placeholder="Attribute name"
                      status={errors?.name ? "error" : ""}
                    />
                    {errors?.name && (
                      <span className="text-red-500 text-xs">
                        {errors?.name?.message}
                      </span>
                    )}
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
              render={({ field }) => {
                return (
                  <>
                    <Input {...field} placeholder="Attribute unit" />
                  </>
                );
              }}
            />
          </div>
        </div>

        <div className="grid gap-2 w-full">
          <div className="grid">
            <Typography.Text strong>Status</Typography.Text>
            <Controller
              control={control}
              name="status"
              render={({ field }) => {
                return (
                  <>
                    <Select
                      {...field}
                      placeholder="Select status"
                      options={[
                        {
                          label: (
                            <MerchantStatusTag
                              statusId={MERCHANT_STATUS.ACTIVE}
                            />
                          ),
                          value: MERCHANT_STATUS.ACTIVE,
                        },
                        {
                          label: (
                            <MerchantStatusTag
                              statusId={MERCHANT_STATUS.INACTIVE}
                            />
                          ),
                          value: MERCHANT_STATUS.INACTIVE,
                        },
                      ]}
                    />
                    {errors?.name && (
                      <span className="text-red-500 text-xs">
                        {errors?.name?.message}
                      </span>
                    )}
                  </>
                );
              }}
            />
          </div>

          <div className="grid">
            <Typography.Text strong>Type</Typography.Text>
            <Controller
              control={control}
              name="type"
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
                    {errors?.name && (
                      <span className="text-red-500 text-xs">
                        {errors?.name?.message}
                      </span>
                    )}
                  </>
                );
              }}
            />
          </div>
        </div>
      </div>

      <div className="mt-2 text-right">
        <Button
          htmlType="submit"
          icon={<SaveOutlined />}
          loading={updateAttributeMutation.isPending}
        >
          Save
        </Button>
      </div>
    </form>
  );
};

export default UpdateAttributeGeneralInfo;
