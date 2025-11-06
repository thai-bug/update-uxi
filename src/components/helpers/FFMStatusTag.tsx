import { FFMStatus } from "@/utils/enums";
import { CheckCircleOutlined, SyncOutlined } from "@ant-design/icons";
import { Tag } from "antd";
import React, { FC, useMemo } from "react";

interface StatusFFMTagProps {
  status?: FFMStatus;
  customColor?: string;
  customText?: string;
}

const FFMStatusTag: FC<StatusFFMTagProps> = ({
  status,
  customColor,
  customText,
}) => {
  const statusManifest = useMemo(() => {
    switch (status) {
      case FFMStatus.ACTIVE:
        return {
          text: "Active",
          color: "green",
          icon: <CheckCircleOutlined />,
        };

      case FFMStatus.AVAILABLE:
        return { text: "Available", color: "blue" };

      case FFMStatus.PICKING:
        return { text: "Picking", color: "orange" };

      case FFMStatus.PICKED:
        return { text: "Picked", color: "red" };

      case FFMStatus.FAILED:
        return { text: "Failed", color: "#cd201f" };

      case FFMStatus.PACKING:
        return { text: "Packing", color: "warning" };

      case FFMStatus.OUT_OF_STOCK:
        return { text: "Out of stock", color: "red" };

      case FFMStatus.PACKED:
        return { text: "Packed", color: "green" };

      case FFMStatus.CHECKING:
        return {
          text: "Checking",
          color: "orange",
          icon: <SyncOutlined spin />,
        };

      case FFMStatus.CONFIRMED:
        return {
          text: "Confirmed",
          color: "green",
          icon: <CheckCircleOutlined />,
        };

      case FFMStatus.SUBMITTED:
        return {
          text: "Submitted",
          color: "green",
          icon: <CheckCircleOutlined />,
        };

      case FFMStatus.INITIALIZED:
        return { text: "Initialized", color: "blue" };

      case FFMStatus.RECEIVED:
        return {
          text: "Received",
          color: "yellow",
          icon: <CheckCircleOutlined />,
        };

      default:
        return;
    }
  }, [status]);

  return (
    <Tag
      color={customColor || statusManifest?.color}
      icon={statusManifest?.icon}
    >
      {customText || statusManifest?.text}
    </Tag>
  );
};

export default FFMStatusTag;
