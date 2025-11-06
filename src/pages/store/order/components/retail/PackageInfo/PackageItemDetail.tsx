import { FormController } from "@/components/helpers/FormController";
import { IShippingOrderForm } from "@/services/order/order.type";
import { IModel } from "@/services/sale/model/model.type";

import { DeleteOutlined } from "@ant-design/icons";

import { Button, Input, InputNumber, Select, Typography } from "antd";
import convert from "convert-units";
import { get, omit, pick } from "lodash";
import { FC, useMemo } from "react";
import { useFormContext } from "react-hook-form";

interface PackageItemDetailProps extends IShippingOrderForm {
  indexKey?: number;
  arrayFields: Record<"id", string>[] | undefined;
  remove: () => void;
  name: string;
}

const PackageItemDetail: FC<PackageItemDetailProps> = ({
  arrayFields,
  remove,
  name,
  isCreate,
  isEdit,
}) => {
  const { control, setValue, watch } = useFormContext();
  const values = watch();

  const itemType = useMemo(() => {
    return get(values, `${name}.type`);
  }, [name, values]);

  const productModels = useMemo(() => {
    return values?.products?.map((item: any) => ({
      ...item.model,
      remainedQuantity: item?.remainedQuantity,
      product: omit(item, ["model"]),
    }));
  }, [values]);

  return (
    <div className="grid md:grid-cols-3 xs:grid-cols-1 gap-x-5 gap-y-2 ">
      <div className="col-span-3 text-right">
        <Button
          icon={<DeleteOutlined />}
          danger
          onClick={remove}
          disabled={arrayFields?.length === 1 || (!isCreate && !isEdit)}
        />
      </div>

      <div>
        <Typography.Text>Name</Typography.Text>
        {itemType !== "custom" ? (
          <FormController
            control={control}
            name={`${name}.modelId`}
            rules={{
              validate: (e) => {
                if (!e) {
                  return "Please select item";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <Select
                {...field}
                allowClear
                disabled={!isCreate && !isEdit}
                className="w-full"
                showSearch
                options={productModels?.map((model: IModel) => ({
                  ...model,
                  label: `${model.product?.name} (${model?.name || ""})`,
                  value: model.id,
                }))}
                filterOption={false}
                onSelect={(_, options) => {
                  field.onChange(options?.id);

                  setValue(`${name}.name`, options?.product?.name);
                  setValue(`${name}.value`, options?.product?.unit);
                  setValue(`${name}.quantity`, options?.remainedQuantity);
                  setValue(`${name}.hsCodeId`, options?.product?.hsCodeId);
                  setValue(`${name}.hsCode`, options?.product?.hsCode);
                  setValue(
                    `${name}.product`,
                    pick(options?.product, ["id", "name", "storeId"])
                  );
                  setValue(
                    `${name}.weight`,
                    options?.weight || options?.product?.weight
                  );
                }}
                status={error?.message ? "error" : undefined}
              />
            )}
          />
        ) : (
          <FormController
            control={control}
            name={`${name}.name`}
            rules={{
              validate: (e) => {
                if (!e) {
                  return "This field is required";
                }
              },
            }}
            render={({ field, fieldState: { error } }) => (
              <Input
                {...field}
                status={error?.message ? "error" : undefined}
                placeholder="Item name"
              />
            )}
          />
        )}
      </div>

      <div>
        <Typography.Text>Weight</Typography.Text>
        <FormController
          control={control}
          name={`${name}.weight`}
          render={({ field, fieldState: { error } }) => (
            <InputNumber
              {...field}
              disabled
              value={convert(field.value || 0)
                .from("g")
                .to("kg")
                ?.toFixed(2)}
              suffix="kg"
              className="w-full"
              status={error?.message ? "error" : undefined}
            />
          )}
        />
      </div>

      <div>
        <Typography.Text>Quantity</Typography.Text>
        <FormController
          control={control}
          name={`${name}.quantity`}
          defaultValue={1}
          rules={{
            validate: (e) => {
              if (!e) {
                return "Please input value of item";
              }
            },
          }}
          render={({ field, fieldState: { error } }) => (
            <InputNumber
              {...field}
              controls={false}
              disabled
              className="w-full"
              min={1}
              onChange={(e: number) => {
                field.onChange(e);
              }}
              status={error?.message ? "error" : undefined}
            />
          )}
        />
      </div>
    </div>
  );
};

export default PackageItemDetail;
