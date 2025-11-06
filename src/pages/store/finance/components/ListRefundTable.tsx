import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetRefundsListQuery } from "@/hooks/finance";
import { CurrentStoreState } from "@/services/store/store.state";
import { convertNumberWithCommas } from "@/utils/string";
import { MERCHANT_STATUS } from "@/utils/enums";
import { Link } from "@tanstack/react-router";
import { Button, Divider, Input, Table, TableProps, Typography } from "antd";
import { round } from "lodash";
import { FC, useMemo, useState } from "react";
import { useRecoilValue } from "recoil";
import { dayjs } from "@/utils/dayjs";
import { ReloadOutlined } from "@ant-design/icons";

interface ListRefundTableProps {
  paymentId?: string;
}

const ListRefundTable: FC<ListRefundTableProps> = ({ paymentId }) => {
  const store = useRecoilValue(CurrentStoreState);

  const [queries, setQueries] = useState<any>({
    page: 1,
    limit: 10,
    storeId: store?.id,
    paymentId,
  });

  const {
    data: refunds,
    isLoading,
    isFetching,
    isRefetching,
    refetch,
  } = useGetRefundsListQuery(queries, {
    refetchOnWindowFocus: false,
    enabled: !!store?.id,
  });

  const columns: TableProps["columns"] = useMemo(
    () => [
      {
        title: "Code",
        dataIndex: "code",
        render(value: string) {
          return (
            <Link to={`/$slug/finance/refund/${value}`}>
              <Typography.Link copyable> {value}</Typography.Link>
            </Link>
          );
        },
        fixed: "left",
        width: 170,
      },
      {
        title: `Amount `,
        dataIndex: "amount",
        render(value: number, record: any) {
          return `${convertNumberWithCommas(round(value / 100, 2))}(${
            record?.currency
          })`;
        },
      },
      {
        title: `Reason`,
        dataIndex: "reason",
        render(value: MERCHANT_STATUS) {
          return value;
        },
      },
      {
        title: `Status`,
        dataIndex: "status",
        render(value: MERCHANT_STATUS) {
          return <MerchantStatusTag statusId={value} />;
        },
      },
      {
        title: "Created at",
        dataIndex: "createdAt",
        render(value: string) {
          return dayjs(value).format("DD/MM/YYYY HH:mm:ss");
        },
      },
    ],
    []
  );

  return (
    <>
      <div className="flex justify-end items-center gap-2">
        <Input.Search
          allowClear
          className="md:w-[300px]"
          placeholder="Search ..."
          onSearch={(e) => {
            setQueries((prev: any) => ({
              ...prev,
              search: e,
            }));
          }}
        />
        <Button
          loading={isLoading || isRefetching || isFetching}
          icon={<ReloadOutlined />}
          onClick={() => refetch()}
        />
      </div>

      <Divider />

      <Table
        rowKey={"id"}
        columns={columns}
        loading={isLoading}
        dataSource={refunds?.data || []}
        pagination={{
          current: queries?.page,
          pageSize: queries?.limit,
          total: refunds?.total,
          onChange: (page, limit) => {
            setQueries((prev: any) => ({
              ...prev,
              page,
              limit,
            }));
          },
        }}
        scroll={{
          x: "max-content",
        }}
      />
    </>
  );
};

export default ListRefundTable;
