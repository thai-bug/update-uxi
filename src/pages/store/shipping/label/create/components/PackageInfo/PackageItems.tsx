import { FC, useEffect, useState } from "react";
import PackageItemDetail from "./PackageItemDetail";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Button, Card, Divider, List } from "antd";
import { PlusCircleFilled } from "@ant-design/icons";
import _ from "lodash";
import { IShippingOrderForm } from "@/services/order/order.type";

interface PackageItemsProps extends IShippingOrderForm {
  name: string;
  packageName: string;
}

const PackageItems: FC<PackageItemsProps> = ({
  name,
  isEdit,
  isCreate,
  packageName,
}) => {
  const { control, setValue } = useFormContext();

  const { fields, append, remove } = useFieldArray({
    control,
    name: name,
    rules: {
      validate: (e) => {
        if (!e?.length) {
          return "Required at least one package";
        }
      },
    },
  });

  const itemsWatch = useWatch({ control, name: name });
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (!itemsWatch) {
      return;
    }

    const items: any[] = _.cloneDeep(itemsWatch);
    let totalWeight = 0;

    items?.forEach((item) => {
      totalWeight += item?.weight * item?.quantity || 0;
    });

    setValue(`${packageName}.weight`, totalWeight);
  }, [itemsWatch, packageName, setValue]);

  return (
    <Card
      title={
        <div
          className="flex justify-between items-center"
          onClick={() => setCollapsed(!collapsed)}
        >
          <div className="text-lg font-bold">Items ({fields?.length})</div>
        </div>
      }
    >
      <List
        dataSource={fields || []}
        renderItem={(_, index: number) => {
          return (
            <List.Item className="!block " key={index}>
              <PackageItemDetail
                indexKey={index}
                name={`${name}.${index}`}
                remove={() => remove(index)}
                isCreate={isCreate}
                isEdit={isEdit}
                arrayFields={fields}
              />
            </List.Item>
          );
        }}
      />

      {(isCreate || isEdit) && (
        <>
          <Divider className="my-2" />
          <div className="semi-list-item block">
            <Button
              type="primary"
              block
              onClick={() => {
                append?.({
                  name: "",
                  items: [],
                });
              }}
              icon={<PlusCircleFilled />}
              disabled={!isCreate && !isEdit}
            >
              Add more item
            </Button>
          </div>
        </>
      )}
    </Card>
  );
};

export default PackageItems;
