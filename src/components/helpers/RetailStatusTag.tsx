import { RETAIL_STATUS } from "@/utils/enums";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  TruckOutlined,
} from "@ant-design/icons";
import { Tag } from "antd";
import { FC } from "react";
interface RetailStatusTagProps {
  status?: RETAIL_STATUS;
}

export const RetailStatusTag: FC<RetailStatusTagProps> = ({ status }) => {
  let color: string = "";
  let statusText = "";
  let icon = null;

  switch (status) {
    case RETAIL_STATUS.PREPARING:
      color = "#F59E0B";
      statusText = "Preparing packages";
      break;

    case RETAIL_STATUS.READY_FOR_INTERNATIONAL_SHIPPING:
      color = "#3B82F6";
      statusText = "Ready for international shipping";
      break;

    case RETAIL_STATUS.RECEIVED_BY_INTERNATIONAL_CARRIER:
      color = "#60A5FA";
      statusText = "Received by international carrier";
      break;

    case RETAIL_STATUS.INTERNATIONAL_TRANSIT:
      color = "#0EA5E9";
      statusText = "International transit";
      icon = <TruckOutlined />;
      break;

    case RETAIL_STATUS.ARRIVED_AT_LOCAL_HUB:
      color = "#22C55E";
      statusText = "Arrived at local hub";
      break;

    case RETAIL_STATUS.OUT_FOR_DELIVERY:
      color = "10B981";
      statusText = "Out for delivery";
      icon = <TruckOutlined />;
      break;

    case RETAIL_STATUS.DELIVERED:
      color = "#16A34A";
      statusText = "Delivered";
      icon = <TruckOutlined />;
      break;

    case RETAIL_STATUS.COMPLETED:
      color = "#0D9488";
      statusText = "Completed";
      icon = <CheckCircleOutlined />;
      break;

    case RETAIL_STATUS.CANCELLED:
      color = "EF4444";
      statusText = "Cancelled";
      icon = <CloseCircleOutlined />;
      break;

    default:
      break;
  }

  return (
    <Tag color={color} icon={icon} className="text-[12px] md:text-[14px]">
      {statusText}
    </Tag>
  );
};

export default RetailStatusTag;
