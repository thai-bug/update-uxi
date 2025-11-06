import { useGetBalanceHistoriesQuery } from "@/hooks/finance";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { convertNumberWithCommas } from "@/utils/string";
import { Table, TableProps, Typography } from "antd";
import { useMemo, useState } from "react";
import { useRecoilValue } from "recoil";

const BalanceHistoriesList = () => {
  const store = useRecoilValue(CurrentStoreState);
  const [queries, setQueries] = useState({
    page: 1,
    limit: 10,
  });

  const { data, isLoading } = useGetBalanceHistoriesQuery(
    {
      ...queries,
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const columns: TableProps["columns"] = useMemo(() => {
    const initItem = [
      {
        title: "Code",
        dataIndex: "code",
        render(value: string) {
          return <Typography.Text copyable>{value}</Typography.Text>;
        },
      },
      {
        title: "Amount",
        dataIndex: "amount",
        render(value: number) {
          return convertNumberWithCommas((value || 0) / 100);
        },
      },
      {
        title: "Currency",
        dataIndex: "currency",
      },
      {
        title: "Description",
        dataIndex: "description",
      },
      {
        title: "Created at",
        dataIndex: "createdAt",
        render(value: string) {
          return dayjs(value).format("HH:mm DD/MM/YYYY");
        },
      },
    ];

    return initItem;
  }, []);

  return (
    <Table
      loading={isLoading}
      dataSource={data?.data}
      columns={columns}
      pagination={{
        total: data?.total,
        current: queries.page,
        pageSize: queries.limit,
        onChange(page, pageSize) {
          setQueries({
            page,
            limit: pageSize,
          });
        },
      }}
    />
  );
};

export default BalanceHistoriesList;
