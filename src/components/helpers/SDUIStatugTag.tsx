import { TEMPLATE_STATUS } from "@/utils/enums/sdui";
import { SyncOutlined } from "@ant-design/icons";
import { Tag } from "antd";
import { FC } from "react";
interface SDUIStatusTagProps {
  status?: TEMPLATE_STATUS;
}

export const SDUIStatusTag: FC<SDUIStatusTagProps> = ({ status }) => {
  let color: string = "";
  let statusText = "";
  let icon = null;
  switch (status) {
    case TEMPLATE_STATUS.PENDING:
      color = "gray";
      statusText = "Pending";
      break;

    case TEMPLATE_STATUS.DEPLOYING:
      color = "yellow";
      statusText = "Deploying";
      icon = <SyncOutlined spin />;
      break;

    case TEMPLATE_STATUS.DEPLOYED:
      color = "green";
      statusText = "Deployed";
      break;

    case TEMPLATE_STATUS.INACTIVE:
      color = "inverse-red";
      statusText = "Inactive";
      break;

    case TEMPLATE_STATUS.ERROR:
      color = "red";
      statusText = "Error";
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

export default SDUIStatusTag;
