import { Empty, Typography } from "antd";
import React from "react";

const NoDataComponent: React.FC = () => (
  <Empty
    image={Empty.PRESENTED_IMAGE_SIMPLE}
    description={
      <span>
        <Typography.Text className="text-gray-400">No Data</Typography.Text>
      </span>
    }
  ></Empty>
);

export default NoDataComponent;
