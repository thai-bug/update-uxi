import { useGetPromotionUsagesQuery } from "@/hooks/discount";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { Link } from "@tanstack/react-router";
import { Table, TableProps, Typography } from "antd";
import { round } from "lodash";
import { FC, useMemo, useState } from "react";
import { useRecoilValue } from "recoil";

interface PromotionUsageListProps {
  promotionCode: string;
}

const PromotionUsageList: FC<PromotionUsageListProps> = ({ promotionCode }) => {
  const store = useRecoilValue(CurrentStoreState);

  const [queries, setQueries] = useState<any>({
    page: 1,
    limit: 10,
  });

  const { data: promotionUsages, isLoading } = useGetPromotionUsagesQuery(
    promotionCode,
    {
      ...queries,
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
    }
  );

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "Order code",
        dataIndex: "orderCode",
        render: (value: string) => {
          return (
            <Link to={`/$slug/orders/${value}`} target="_blank">
              <Typography.Link copyable>{value}</Typography.Link>
            </Link>
          );
        },
      },
      {
        title: "Amount",
        dataIndex: "amount",
        render: (value: number) => {
          return round(value / 100, 2);
        },
      },
      {
        title: "Created at",
        dataIndex: "createdAt",
        render: (value: string) => {
          return dayjs(value).format("DD/MM/YYYY HH:mm:ss");
        },
      },
    ];
  }, []);

  return (
    <Table
      rowKey={"id"}
      columns={columns}
      dataSource={promotionUsages?.data || []}
      loading={isLoading}
      pagination={{
        current: queries.page,
        pageSize: queries.limit,
        total: promotionUsages?.total,
        onChange(page, limit) {
          setQueries((prev: any) => ({ ...prev, page, limit }));
        },
      }}
    />
  );
};

export default PromotionUsageList;
