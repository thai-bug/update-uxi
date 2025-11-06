import { dayjs } from "@/utils/dayjs";
import { getRouteApi } from "@tanstack/react-router";
import { Table, TableProps } from "antd";
import { FC, useMemo } from "react";

interface TransactionsListProps {
  data?: any[];
  total?: number;
  loading?: boolean;
  currency?: string;
}

const routeApi = getRouteApi("/_authenticated/$slug/finance/wallets/");

const TransactionsList: FC<TransactionsListProps> = ({
  data,
  loading,
  currency,
  total,
}) => {
  const search: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "Id",
        dataIndex: "id",
        key: "id",
      },
      {
        title: `Amount (${currency || "AUD"})`,
        dataIndex: "amount",
        key: "amount",
      },
      {
        title: `Payer`,
        dataIndex: "payer_name",
        key: "payer_name",
      },
      {
        title: `Reference`,
        dataIndex: "description",
        key: "description",
      },
      {
        title: "Type",
        dataIndex: "type",
        key: "type",
      },
      {
        title: "Status",
        dataIndex: "status",
        key: "status",
      },
      {
        title: "Created at (HH:mm DD/MM/YYYY)",
        dataIndex: "create_time",
        key: "create_time",
        render: (date: Date) => {
          return dayjs(date).format("hh:mm DD/MM/YYYY");
        },
      },
    ];
  }, [currency]);

  return (
    <>
      <Table
        dataSource={data}
        columns={columns}
        loading={loading}
        rowKey={"id"}
        pagination={{
          total,
          current: Number(search?.["page"]) || 1,
          pageSize: Number(search?.["limit"]) || 10,
          onChange(page, pageSize) {
            navigate({
              search: {
                ...search,
                page: `${page}`,
                limit: `${pageSize}`,
              },
            });
          },
        }}
      />
    </>
  );
};

export default TransactionsList;
