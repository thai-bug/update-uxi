import { IVariant } from "@/services/sale/variant/variant.type";
import { CurrentStoreState } from "@/services/store/store.state";
import { Input, InputNumber, List, Radio, Tag, Typography } from "antd";
import { get } from "lodash";
import { FC, useEffect } from "react";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { useRecoilValue } from "recoil";

interface ProductOptionsListFormProps {
  selectedAttributes?: any[];
}

const ProductOptionsListForm: FC<ProductOptionsListFormProps> = ({
  selectedAttributes,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const { control, watch, setValue } = useFormContext();

  const models = watch("models");

  const { fields } = useFieldArray({
    control,
    name: "models",
  });

  useEffect(() => {
    const tempArray: any[] = [];
    if (selectedAttributes?.length === 0) return;

    selectedAttributes?.forEach((item) => {
      tempArray.push(
        item?.selectedVariants?.map((variant: IVariant) => ({
          value: variant?.value,
          attribute: item?.name,
          variantId: variant?.id,
          storeId: store?.id,
          price: null,
          isDefault: false,
        }))
      );
    });

    const mappedArray = tempArray
      .reduce(
        (acc, curr) =>
          acc?.flatMap((a: any) => curr?.map((b: any) => [...a, b])),
        [[]]
      )
      ?.filter((item: any) => !!item?.length)
      ?.map((item: any) => {
        return {
          configs: item,
          price: null,
          isDefault: false,
          storeId: store?.id,
        };
      });

    setValue("models", mappedArray);
  }, [selectedAttributes, setValue, store.id]);

  useEffect(() => {}, []);

  return (
    <div>
      <div className="hidden md:flex mt-4 gap-2 justify-between">
        <div>
          <Typography.Text strong className="text-center">
            Is Default
          </Typography.Text>
        </div>

        <div>
          <Typography.Text strong>Options</Typography.Text>
        </div>

        <div>
          <Typography.Text strong>Name </Typography.Text>
        </div>

        <div>
          <Typography.Text strong>Price </Typography.Text>
        </div>

        <div>
          <Typography.Text strong>SKU </Typography.Text>
        </div>

        <div>
          <Typography.Text strong>Weight (kg) </Typography.Text>
        </div>
      </div>
      <List
        dataSource={fields}
        renderItem={(items, index) => {
          const mergedVariants = [
            get(items, "configs.0"),
            get(items, "configs.1"),
            get(items, "configs.2"),
          ]?.filter((item) => !!item);

          return (
            <List.Item className="!justify-between gap-8">
              <Controller
                control={control}
                name={`models.${index}.isDefault`}
                render={({ field }) => {
                  return (
                    <Radio
                      {...field}
                      checked={field.value}
                      onChange={() => {
                        models?.forEach((_model: any, subIndex: number) => {
                          setValue(
                            `models.${subIndex}.isDefault`,
                            subIndex === index
                          );
                        });
                      }}
                    >
                      Default
                    </Radio>
                  );
                }}
              />
              <div className="flex gap-2 !w-44 md:!w-32 ">
                {mergedVariants?.map((item: any, subIndex) => (
                  <Tag key={subIndex}>
                    <Typography.Text strong className="text-[12px]">
                      {item?.value}
                    </Typography.Text>
                  </Tag>
                ))}
              </div>
              <Controller
                control={control}
                name={`models.${index}.name`}
                render={({ field }) => {
                  return (
                    <Input
                      {...field}
                      className="!w-44 md:!w-32 "
                      placeholder="Name (optional)"
                    />
                  );
                }}
              />
              <Controller
                control={control}
                name={`models.${index}.price`}
                defaultValue={0}
                render={({ field }) => {
                  return (
                    <InputNumber
                      {...field}
                      className="!w-44 md:!w-32 "
                      controls={false}
                      min={0}
                      placeholder="Price"
                      suffix={store?.setting?.currency}
                    />
                  );
                }}
              />
              <Controller
                control={control}
                name={`models.${index}.sku`}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <Input
                      {...field}
                      className="!w-44 md:!w-32 "
                      placeholder={error?.message || "SKU"}
                      status={error && "error"}
                    />
                  );
                }}
              />

              <Controller
                control={control}
                name={`models.${index}.weight`}
                rules={{
                  required: "Not empty",
                }}
                defaultValue={0.1}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <div className="grid gap-1">
                      <InputNumber
                        {...field}
                        className="!w-44 md:!w-32 "
                        controls={false}
                        min={0.1}
                        placeholder={error?.message || "Weight"}
                        suffix={"kg"}
                        status={error && "error"}
                      />
                    </div>
                  );
                }}
              />
            </List.Item>
          );
        }}
      />
    </div>
  );
};

export default ProductOptionsListForm;
