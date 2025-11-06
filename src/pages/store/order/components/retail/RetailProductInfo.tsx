import { IRetailOrderForm } from "@/services/order/order.type";
import { convertNumberWithCommas } from "@/utils/string";
import { Card, InputNumber, List, Tag, Typography } from "antd";
import convert from "convert-units";
import { FC } from "react";

interface RetailProductInfoProps extends IRetailOrderForm {
  products?: any[];
}

const RetailProductInfo: FC<RetailProductInfoProps> = ({ products }) => {
  return (
    <Card title={<Typography.Text strong>Products</Typography.Text>}>
      <List
        dataSource={products || []}
        renderItem={(item: any) => {
          return (
            <List.Item
              actions={[
                <InputNumber
                  min={1}
                  size="middle"
                  disabled
                  value={item?.quantity}
                  controls={false}
                  placeholder="Quantity"
                />,
                <div className="min-w-20">
                  <Typography.Text>
                    $
                    {convertNumberWithCommas(
                      ((item?.model?.price || 0) * item?.quantity) / 100
                    )}
                  </Typography.Text>
                </div>,
                <div className="min-w-20">
                  <Typography.Text>
                    {convertNumberWithCommas(
                      convert((item?.model?.weight || 0) * item?.quantity)
                        .from("g")
                        .to("kg")
                    )}
                    kg
                  </Typography.Text>
                </div>,
              ]}
            >
              <List.Item.Meta
                avatar={<img src={item?.image} width={50} />}
                title={<Typography.Text strong>{item?.name}</Typography.Text>}
                description={
                  <div>
                    <Tag>{item?.model?.name}</Tag>
                  </div>
                }
              />
            </List.Item>
          );
        }}
      />
    </Card>
  );
};

export default RetailProductInfo;
