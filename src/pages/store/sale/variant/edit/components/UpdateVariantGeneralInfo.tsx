import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetAttributesQuery } from "@/hooks/sale";
import { updateVariant } from "@/services/sale/variant/variant.api";
// import { updateOption } from "@/services/sale/model/model.api";
import { IVariant } from "@/services/sale/variant/variant.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { IStore } from "@/services/store/store.type";
import { MERCHANT_STATUS } from "@/utils/enums";
import { SaveOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { Button, Input, message, Select, Typography } from "antd";
import { pick } from "lodash";
import { FC, useCallback, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface UpdateVariantGeneralInfoProps {
  store?: IStore;
  data?: IVariant;
}

const UpdateVariantGeneralInfo: FC<UpdateVariantGeneralInfoProps> = ({
  // store,
  data,
}) => {
  const store = useRecoilValue(CurrentStoreState);
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<Partial<IVariant>>();

  const { data: attributes } = useGetAttributesQuery({
    storeId: store?.id,
    search: data?.attribute?.name,
  });

  const updateOptionMutation = useMutation({
    mutationFn: updateVariant,
    onSuccess() {
      message.success("Update option successfully");
    },
    onError(error: any) {
      message.error(error?.response?.data?.message || "Update option failed");
    },
  });

  const onSubmit = useCallback(
    (values: Partial<IVariant>) => {
      const payload = pick(values, ["value", "status"]);
      updateOptionMutation.mutate({
        id: data?.id,
        data: payload,
        storeId: store?.id,
      });
    },
    [data?.id, store?.id, updateOptionMutation]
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
            <Typography.Text strong>Value</Typography.Text>
            <Controller
              control={control}
              name="value"
              rules={{
                validate: (e) => {
                  if (!e) {
                    return "This field is required";
                  }
                },
              }}
              render={({ field }) => {
                return (
                  <>
                    <Input {...field} placeholder="Value of option" />
                    {errors?.name && (
                      <span className="text-red-500 text-xs">
                        {errors?.value?.message}
                      </span>
                    )}
                  </>
                );
              }}
            />
          </div>

          <div className="grid">
            <Typography.Text strong>Attribute</Typography.Text>
            <Controller
              control={control}
              name="attribute.id"
              render={({ field }) => {
                return (
                  <Select
                    {...field}
                    disabled
                    placeholder="Select status"
                    options={attributes?.data?.map((item) => ({
                      label: item.name,
                      value: item.id,
                    }))}
                  />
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
        </div>
      </div>

      <div className="mt-2 text-right">
        <Button
          htmlType="submit"
          icon={<SaveOutlined />}
          loading={updateOptionMutation.isPending}
        >
          Save
        </Button>
      </div>
    </form>
  );
};

export default UpdateVariantGeneralInfo;
