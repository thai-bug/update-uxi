import { MERCHANT_STATUS } from "@/utils/enums";
import {
  AlertOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  DashOutlined,
  EyeOutlined,
  FrownOutlined,
  LockOutlined,
  RotateLeftOutlined,
  ShoppingOutlined,
  SmileOutlined,
  SyncOutlined,
  TruckOutlined,
} from "@ant-design/icons";
import { Tag } from "antd";
import { FC } from "react";
interface MerchantStatusTagProps {
  statusId?: MERCHANT_STATUS;
}

export const MerchantStatusTag: FC<MerchantStatusTagProps> = ({ statusId }) => {
  let color: string = "";
  let statusText = "";
  let icon = null;
  switch (statusId) {
    case MERCHANT_STATUS.ACTIVE:
      color = "green";
      statusText = "Active";
      break;

    case MERCHANT_STATUS.INACTIVE:
      color = "yellow";
      statusText = "Inactive";
      icon = <LockOutlined />;
      break;

    case MERCHANT_STATUS.UNVERIFIED:
      color = "#f50";
      statusText = "Unverified";
      break;

    case MERCHANT_STATUS.VERIFIED:
      color = "cyan";
      statusText = "Verified";
      break;

    case MERCHANT_STATUS.INITIALIZED:
      color = "blue";
      statusText = "Initialized";
      break;

    case MERCHANT_STATUS.PAID:
      color = "green";
      statusText = "Paid";
      icon = <CheckCircleOutlined />;
      break;

    case MERCHANT_STATUS.CANCELLED:
      color = "red";
      statusText = "Canceled";
      icon = <CloseCircleOutlined />;
      break;

    case MERCHANT_STATUS.COMPLETE:
      color = "green";
      statusText = "Completed";
      icon = <CheckCircleOutlined />;
      break;

    case MERCHANT_STATUS.WAITING_CONFIRM:
      color = "orange";
      statusText = "Waiting confirm";
      icon = <DashOutlined />;
      break;

    case MERCHANT_STATUS.PROCESSING:
      color = "yellow";
      statusText = "Processing";
      icon = <SyncOutlined spin />;
      break;

    case MERCHANT_STATUS.TERMINATED:
      color = "red";
      statusText = "Terminated";
      break;

    case MERCHANT_STATUS.PENDING:
      color = "default";
      statusText = "Pending";
      icon = <ClockCircleOutlined />;
      break;

    case MERCHANT_STATUS.SENT:
      color = "green";
      statusText = "Sent";
      icon = <CheckCircleOutlined />;
      break;

    case MERCHANT_STATUS.REJECTED:
      color = "red";
      statusText = "Reject";
      icon = <CloseCircleOutlined />;
      break;

    case MERCHANT_STATUS.REFUNDED:
      color = "orange";
      statusText = "Refunded";
      icon = <RotateLeftOutlined />;
      break;

    case MERCHANT_STATUS.ON_WAY:
      color = "#2db7f5";
      statusText = "On way";
      icon = <TruckOutlined className="animate-pulse" />;
      break;

    case MERCHANT_STATUS.FAILED:
      color = "#fc5d5d";
      statusText = "Failed";
      icon = <FrownOutlined />;
      break;

    case MERCHANT_STATUS.READY_FOR_DELIVERY:
      color = "#d1c626";
      statusText = "Ready for delivery";
      icon = <AlertOutlined className="animate-pulse" />;
      break;

    case MERCHANT_STATUS.READY_FOR_PICKUP:
      color = "#a4ed8a";
      statusText = "Ready for pick up";
      icon = <ShoppingOutlined className="animate-pulse" />;
      break;

    case MERCHANT_STATUS.DELIVERED:
      color = "green";
      statusText = "Delivered";
      icon = <SmileOutlined className="animate-pulse" />;
      break;

    case MERCHANT_STATUS.IN_REVIEW:
      color = "yellow";
      statusText = "In review";
      icon = <EyeOutlined className="animate-pulse" />;
      break;

    case MERCHANT_STATUS.ON_HOLD:
      color = "red";
      statusText = "On hold";
      icon = <LockOutlined />;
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

export default MerchantStatusTag;
