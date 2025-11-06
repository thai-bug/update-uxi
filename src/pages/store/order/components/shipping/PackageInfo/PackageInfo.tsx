import { DeleteOutlined, PlusCircleFilled } from "@ant-design/icons";
import {
  Button,
  Card,
  Divider,
  Input,
  InputNumber,
  List,
  Typography,
} from "antd";
import { FC } from "react";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { ulid } from "ulid";
import PackageItems from "./PackageItems";
import { IShippingOrderForm } from "@/services/order/order.type";
import { IShippingOrder } from "@/services/shipping/shipping.type";
import convert from "convert-units";
import ErrorText from "@/components/helpers/ErrorText";

interface PackageInfoProps extends IShippingOrderForm {
  name: string;
}

const PackageInfo: FC<PackageInfoProps> = ({ isCreate, isEdit }) => {
  const {
    control,
    formState: { errors },
  } = useFormContext<IShippingOrder>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "packages",
    rules: {
      validate: (e) => {
        if (!e?.length) {
          return "Required at least one package";
        }
      },
    },
  });

  return (
    <Card title={<div className="text-lg">Package info</div>}>
      {(isCreate || isEdit) && (
        <>
          <Button
            type="primary"
            block
            onClick={() => {
              append?.({
                code: ulid(),
                items: [{}],
              });
            }}
            icon={<PlusCircleFilled />}
          >
            Add more package
          </Button>

          <Divider className="my-5" />
        </>
      )}

      <List
        bordered
        dataSource={fields || []}
        renderItem={({ id }, index: number) => {
          return (
            <List.Item className="!block" key={index}>
              <div>
                {(isCreate || isEdit) && (
                  <div className="text-right">
                    <Button
                      icon={<DeleteOutlined />}
                      danger
                      onClick={() => {
                        remove?.(Number(id));
                      }}
                      disabled={fields?.length === 1}
                    />
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-x-5 gap-y-2">
                  <div>
                    <Typography.Text>Code</Typography.Text>
                    <Controller
                      control={control}
                      name={`packages.${index}.code`}
                      render={({ field }) => <Input disabled {...field} />}
                    />
                  </div>

                  <div>
                    <Typography.Text>Total weight (Kg)</Typography.Text>
                    <Controller
                      control={control}
                      name={`packages.${index}.weight`}
                      rules={{
                        validate: (e) => {
                          if (!e) {
                            return "Please input weight of package";
                          }
                          if (e <= 0) {
                            return "Weight of package must be greater than 0";
                          }
                        },
                      }}
                      render={({ field, fieldState: { error } }) => {
                        return (
                          <InputNumber
                            controls={false}
                            {...field}
                            value={convert(field.value)
                              .from("g")
                              .to("kg")
                              .toFixed(2)}
                            disabled
                            className="w-full"
                            min={0}
                            status={error ? "error" : undefined}
                          />
                        );
                      }}
                    />
                  </div>
                </div>

                <div className="my-2 grid grid-cols-3 gap-x-5">
                  <div>
                    <Typography.Text>Width (cm)</Typography.Text>
                    <Controller
                      control={control}
                      name={`packages.${index}.width`}
                      defaultValue={5}
                      rules={{
                        validate: (e) => {
                          if (!e) {
                            return "Please input width of package";
                          }
                          if (e <= 0) {
                            return "Width of package must be greater than 0";
                          }
                        },
                      }}
                      render={({ field, fieldState: { error } }) => (
                        <InputNumber
                          controls={false}
                          {...field}
                          disabled={!isEdit && !isCreate}
                          className="w-full"
                          min={5}
                          status={error ? "error" : undefined}
                        />
                      )}
                    />
                  </div>

                  <div>
                    <Typography.Text>Height (cm)</Typography.Text>
                    <Controller
                      control={control}
                      name={`packages.${index}.height`}
                      defaultValue={5}
                      rules={{
                        validate: (e) => {
                          if (!e) {
                            return "Please input height of package";
                          }
                          if (e <= 0) {
                            return "Height of package must be greater than 0";
                          }
                        },
                      }}
                      render={({ field, fieldState: { error } }) => (
                        <InputNumber
                          controls={false}
                          {...field}
                          disabled={!isEdit && !isCreate}
                          className="w-full"
                          min={5}
                          status={error ? "error" : undefined}
                        />
                      )}
                    />
                  </div>

                  <div>
                    <Typography.Text>Length (cm)</Typography.Text>
                    <Controller
                      control={control}
                      name={`packages.${index}.length`}
                      defaultValue={5}
                      rules={{
                        validate: (e) => {
                          if (!e) {
                            return "Please input length of package";
                          }
                          if (e <= 0) {
                            return "Length of package must be greater than 0";
                          }
                        },
                      }}
                      render={({ field, fieldState: { error } }) => (
                        <InputNumber
                          controls={false}
                          {...field}
                          disabled={!isEdit && !isCreate}
                          className="w-full"
                          min={5}
                          status={error ? "error" : undefined}
                        />
                      )}
                    />
                  </div>
                </div>

                <Divider className="my-2" />

                <PackageItems
                  isEdit={isEdit}
                  isCreate={isCreate}
                  name={`packages.${index}.items`}
                  packageName={`packages.${index}`}
                />
              </div>
            </List.Item>
          );
        }}
        footer={<ErrorText message={errors?.packages?.message?.toString()} />}
      />
    </Card>
  );
};

export default PackageInfo;
