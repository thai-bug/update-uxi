import { Table, TableProps } from "antd";
import { FC } from "react";

interface InboundRequestListTableProps {
  data?: any[];
  loading?: boolean;
  columns?: TableProps["columns"];
  pagination?: TableProps["pagination"];
}

const InboundRequestListTable: FC<InboundRequestListTableProps> = ({
  data,
  loading,
  columns,
  pagination,
}) => {
  return (
    <Table
      dataSource={data}
      loading={loading}
      columns={columns}
      pagination={pagination}
    />
  );
};

export default InboundRequestListTable;
