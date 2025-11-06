import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { MERCHANT_STATUS } from "@/utils/enums";
import { Table, TableProps } from "antd";
import { FC, useMemo } from "react";

interface ContactsListTableProps {
  data?: any[];
  loading?: boolean;
  total?: number;
}

const ContactsListTable: FC<ContactsListTableProps> = ({
  data = [],
  loading = false,
  total = 0,
}) => {
  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "Name",
        dataIndex: "name",
        key: "name",
        render: (_: any, { name, phoneNumber }: any) => {
          return name || phoneNumber;
        },
      },
      {
        title: "Phone number",
        dataIndex: "phoneNumber",
        key: "phoneNumber",
      },
      {
        title: "Status",
        dataIndex: "status",
        key: "statusId",
        render: (value: MERCHANT_STATUS) => {
          return <MerchantStatusTag statusId={value} />;
        },
      },
    ];
  }, []);

  return (
    <Table
      columns={columns}
      dataSource={data}
      loading={loading}
      rowKey={"id"}
      pagination={{
        total,
      }}
    />
  );
};

export default ContactsListTable;
