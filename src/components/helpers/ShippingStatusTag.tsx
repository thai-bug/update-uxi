import { SHIPPING_STATUS, SHIPPING_STATUS_LIST } from "@/utils/enums/shipping";
import { Tag } from "antd";
import { FC } from "react";

interface ShippingStatusTagProps {
  status?: SHIPPING_STATUS;
  text?: string;
}

const ShippingStatusTag: FC<ShippingStatusTagProps> = ({ status = 0 }) => {
  let color: any;

  switch (status) {
    case 0:
      color = "red";
      break;

    case 1:
      color = "green";
      break;

    case 2:
      color = "blue";
      break;

    case 3:
      color = "light-blue";
      break;

    case 4:
      color = "red";
      break;

    default:
      color = "blue";
      break;
  }
  return (
    <Tag color={color}>
      {status &&
        SHIPPING_STATUS_LIST?.find((item) => item.code === status)?.name}
    </Tag>
  );
};

export default ShippingStatusTag;
