import { FormController } from "@/components/helpers/FormController";
import { useGetModelsQuery } from "@/hooks/sale";
import { IShippingOrderForm } from "@/services/order/order.type";
import { IModel } from "@/services/sale/model/model.type";

import { DeleteOutlined } from "@ant-design/icons";

import { useDebounce } from "@uidotdev/usehooks";
import { Button, Input, InputNumber, Select, Typography } from "antd";
import { get } from "lodash";
import { FC, useMemo, useState } from "react";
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

  const { storeId } = values;

  const itemType = useMemo(() => {
    return get(values, `${name}.type`);
  }, [name, values]);

  const [search, setSearch] = useState<string>();
  const searchDebounce = useDebounce(search, 800);

  const { data: productModels } = useGetModelsQuery(
    { storeId, search: searchDebounce },
    {
      refetchOnWindowFocus: false,
      enabled: !!storeId,
    }
  );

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
                onSearch={(e) => setSearch(e)}
                options={productModels?.data?.map((model: IModel) => ({
                  ...model,
                  label: `${model.name} (${model?.product?.sku || ""})`,
                  value: model.id,
                }))}
                filterOption={false}
                // notFoundContent={
                //   <>
                //     {isLoading && <Spin />}
                //     {!isLoading && (
                //       <Button
                //         href={`/''}/fulfillment/products`}
                //         target="_blank"
                //         icon={<PlusCircleFilled />}
                //       >
                //         Add product
                //       </Button>
                //     )}
                //   </>
                // }
                onSelect={(_, options) => {
                  field.onChange(options?.id);

                  setValue(`${name}.hsCodeId`, options?.product?.hsCodeId);
                  setValue(`${name}.code`, options?.product?.hsCode);
                  setValue(`${name}.name`, options?.product?.name);
                  setValue(`${name}.value`, options?.product?.unit);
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
        <Typography.Text>HS Code</Typography.Text>
        <FormController
          control={control}
          name={`${name}.code`}
          render={({ field, fieldState: { error } }) => (
            <Input
              disabled
              className="w-full"
              {...field}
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
              controls={false}
              {...field}
              disabled={!isCreate && !isEdit}
              hideButtons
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
