import ErrorText from "@/components/helpers/ErrorText";
import { useGetHsCodesQuery } from "@/hooks/setting";
import { IShippingOrderForm } from "@/services/order/order.type";

import { DeleteOutlined } from "@ant-design/icons";

import { Button, Input, InputNumber, Select, Typography } from "antd";
import { FC } from "react";
import { Controller, useFormContext } from "react-hook-form";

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
  const { control } = useFormContext();

  const { data: hsCodes } = useGetHsCodesQuery({
    refetchOnWindowFocus: false,
  });

  // const [search, setSearch] = useState<string>();
  // const searchDebounce = useDebounce(search, 800);

  // const { data: productModels } = useGetModelsQuery(
  //   { storeId, search: searchDebounce },
  //   {
  //     refetchOnWindowFocus: false,
  //     enabled: !!storeId,
  //   }
  // );

  return (
    <div className="grid md:grid-cols-2 xs:grid-cols-1 gap-x-5 gap-y-2">
      <div className="col-start-2 text-right">
        <Button
          icon={<DeleteOutlined />}
          danger
          onClick={remove}
          disabled={arrayFields?.length === 1 || (!isCreate && !isEdit)}
        />
      </div>

      <div>
        <Typography.Text>Name</Typography.Text>
        <Controller
          control={control}
          name={`${name}.name`}
          rules={{
            validate: (e) => {
              if (!e) {
                return "Please select item";
              }
            },
          }}
          render={({ field, fieldState: { error } }) => (
            <Input
              {...field}
              allowClear
              disabled={!isCreate && !isEdit}
              placeholder="Name of item"
              // showSearch
              // onSearch={(e) => setSearch(e)}
              // options={productModels?.data?.map((model: IModel) => ({
              //   ...model,
              //   label: `${model.name} (${model?.product?.sku || ""})`,
              //   value: model.id,
              // }))}
              // filterOption={false}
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
              // onSelect={(_, options) => {
              //   field.onChange(options?.id);

              //   setValue(`${name}.hsCodeId`, options?.product?.hsCodeId);
              //   setValue(`${name}.code`, options?.product?.hsCode);
              //   setValue(`${name}.name`, options?.product?.name);
              //   setValue(`${name}.value`, options?.product?.unit);
              //   setValue(
              //     `${name}.weight`,
              //     options?.weight || options?.product?.weight
              //   );
              // }}
              status={error?.message ? "error" : undefined}
            />
          )}
        />
      </div>

      <div>
        <Typography.Text>HS Code</Typography.Text>
        <Controller
          control={control}
          name={`${name}.code`}
          render={({ field, fieldState: { error } }) => (
            <Select
              {...field}
              className="w-full"
              options={hsCodes?.map((hsCode: any) => ({
                label: `${hsCode.name}(${hsCode.hs_code})`,
                value: hsCode.hs_code,
              }))}
              placeholder="HS code"
              status={error?.message ? "error" : undefined}
            />
          )}
        />
      </div>

      <div className="">
        <Typography.Text>Weight</Typography.Text>
        <Controller
          control={control}
          name={`${name}.weight`}
          render={({ field, fieldState: { error } }) => (
            <>
              <InputNumber
                {...field}
                disabled={!isCreate && !isEdit}
                className="w-full"
                controls={false}
                suffix="kg"
                placeholder="Weight"
                status={error?.message ? "error" : undefined}
              />
              <ErrorText>{error?.message}</ErrorText>
            </>
          )}
        />
      </div>

      <div>
        <Typography.Text>Quantity</Typography.Text>
        <Controller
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
            <>
              <InputNumber
                {...field}
                controls={false}
                disabled={!isCreate && !isEdit}
                className="w-full"
                min={1}
                status={error?.message ? "error" : undefined}
              />
              <ErrorText>{error?.message}</ErrorText>
            </>
          )}
        />
      </div>
    </div>
  );
};

export default PackageItemDetail;
