import ErrorText from "@/components/helpers/ErrorText";
import { IAttribute } from "@/services/sale/attribute/attribute.type";
import { IVariant } from "@/services/sale/variant/variant.type";
import { DeleteOutlined } from "@ant-design/icons";
import { Button, Empty, Select, Spin, Typography } from "antd";
import { FC } from "react";
import { Controller, useFormContext } from "react-hook-form";

interface VariantItemProps {
  name: string;
  variants: IVariant[];
  isLoadingVariants?: boolean;
  attributes: IAttribute[];
  isLoadingAttributes?: boolean;
  onSearchAttribute?: (value: string) => void;
  onSearchVariant?: (value: string) => void;
  onDelete?: () => void;
  onBlurVariant?: () => void;
  onFocusVariant?: () => void;
  onCreateVariant?: (values: any) => void;
  onCreateAttribute?: () => void;

  onChangeAttribute?: () => void;
  onChangeVariant?: () => void;
}

const VariantItem: FC<VariantItemProps> = ({
  name,
  attributes,
  variants,
  isLoadingAttributes,
  isLoadingVariants,
  onDelete,
  onBlurVariant,
  onFocusVariant,
  onSearchAttribute,
  onSearchVariant,
  onCreateVariant,
  onCreateAttribute,
  onChangeAttribute,
  onChangeVariant,
}) => {
  const { control, setValue, watch } = useFormContext();
  const watchedValues = watch(name);

  return (
    <div className="grid grid-cols-7 gap-4 place-items-end">
      <div className="col-span-3 w-full">
        <Typography.Text>Attribute</Typography.Text>
        <Controller
          control={control}
          name={`${name}.attributeId`}
          rules={{
            required: "This field is required",
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Select
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  setValue(`${name}.variantId`, null);
                  onChangeAttribute?.();
                }}
                showSearch
                filterOption={false}
                className="w-full"
                placeholder="Select attribute"
                options={attributes?.map((item) => ({
                  label: item.name,
                  value: item.id,
                }))}
                onSearch={onSearchAttribute}
                notFoundContent={
                  isLoadingAttributes ? (
                    <div className="flex justify-center">
                      <Spin />
                    </div>
                  ) : (
                    <>
                      <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description="No data"
                      />
                      <div className="flex justify-center">
                        <Button
                          onClick={() => {
                            onCreateAttribute?.();
                          }}
                        >
                          Create attribute
                        </Button>
                      </div>
                    </>
                  )
                }
                status={error && "error"}
              />
              <ErrorText>{error?.message}</ErrorText>
            </>
          )}
        />
      </div>

      <div className="col-span-3 w-full">
        <Typography.Text>Variant</Typography.Text>
        <Controller
          control={control}
          name={`${name}.variantId`}
          rules={{
            required: "This field is required",
          }}
          render={({ field, fieldState: { error } }) => (
            <>
              <Select
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  onChangeVariant?.();
                }}
                showSearch
                onBlur={onBlurVariant}
                onFocus={onFocusVariant}
                filterOption={false}
                className="w-full"
                placeholder="Select variant"
                options={variants?.map((item) => ({
                  label: item.value,
                  value: item.id,
                }))}
                onSearch={(e) => {
                  onSearchVariant?.(e);
                }}
                notFoundContent={
                  isLoadingVariants ? (
                    <div className="flex justify-center">
                      <Spin />
                    </div>
                  ) : (
                    <>
                      <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description="No data"
                      />
                      <div className="flex justify-center">
                        <Button
                          onClick={() => {
                            onCreateVariant?.({
                              attributeId: watchedValues.attributeId,
                            });
                          }}
                        >
                          Create variant
                        </Button>
                      </div>
                    </>
                  )
                }
                status={error && "error"}
              />

              <ErrorText>{error?.message}</ErrorText>
            </>
          )}
        />
      </div>

      <div className="flex justify-end">
        <Button icon={<DeleteOutlined />} danger onClick={onDelete} />
      </div>
    </div>
  );
};

export default VariantItem;
