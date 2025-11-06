import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetWalletTransactionsQuery } from "@/hooks/finance";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { dayjs } from "@/utils/dayjs";
import { MERCHANT_STATUS } from "@/utils/enums";
import { convertNumberWithCommas } from "@/utils/string";
import { ReloadOutlined, UnlockOutlined } from "@ant-design/icons";
import { getRouteApi } from "@tanstack/react-router";
import {
  Button,
  Card,
  DatePicker,
  Divider,
  Input,
  Select,
  Table,
  TableProps,
  Typography,
} from "antd";
import { useMemo, useState } from "react";
import UnlockTransactionModal from "../../wallet/components/UnlockTransactionModal";

const routeApi = getRouteApi(
  "/_authenticated/$slug/finance/wallet-transactions/"
);

const WalletTransactionsListPage = () => {
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [selectedWallet, setSelectedWallet] = useState<any>(null);

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const {
    data: transactions,
    isLoading,
    refetch,
  } = useGetWalletTransactionsQuery(
    {
      ...queries,
      storeId: store?.id,
      isGettingWallet: true,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "Code",
        dataIndex: "code",
        render(value: string) {
          return <Typography.Text copyable>{value}</Typography.Text>;
        },
        fixed: "left",
        width: 180,
      },
      {
        title: `Received Amount`,
        dataIndex: "receivedAmount",
        render(value: number, record: any) {
          return `${convertNumberWithCommas(value / 100)} $(${record?.wallet?.currency})`;
        },
      },
      {
        title: `Amount `,
        dataIndex: "amount",
        render(value: number, record: any) {
          return `${convertNumberWithCommas(value / 100)} $(${record?.wallet?.currency})`;
        },
      },
      {
        title: `Fees `,
        dataIndex: "fees",
        render(value: number, record: any) {
          return `${convertNumberWithCommas(value / 100)} $(${record?.wallet?.currency})`;
        },
      },
      {
        title: `Description `,
        dataIndex: "description",
      },
      {
        title: `Sender`,
        dataIndex: "metadata",
        key: "sender",
        render(value: any) {
          return value?.sender?.accountHolderName;
        },
      },
      {
        title: `Status`,
        dataIndex: "status",
        render(value: number) {
          return <MerchantStatusTag statusId={value} />;
        },
      },
      {
        title: "Created At",
        dataIndex: "createdAt",
        render(value: string) {
          return dayjs(value).format("DD/MM/YYYY HH:mm:ss");
        },
      },
      {
        title: "",
        dataIndex: "code",
        key: "actions",
        render(_: string, record: any) {
          if (
            [MERCHANT_STATUS.ON_HOLD, MERCHANT_STATUS.REJECTED].includes(
              record?.status
            )
          ) {
            return (
              <Button
                icon={<UnlockOutlined />}
                color="green"
                variant="outlined"
                onClick={() => {
                  setSelectedTransaction(record);
                  setSelectedWallet(record?.wallet);
                }}
              />
            );
          }
        },
      },
    ];
  }, []);

  return (
    <>
      <Card title="Wallet Transactions">
        <div className="flex flex-col md:flex-row gap-2 justify-end">
          <Select
            className="min-w-32"
            placeholder="Status"
            allowClear
            defaultValue={queries.status}
            onChange={(value) =>
              navigate({ search: { ...queries, status: value } })
            }
            options={[
              {
                value: MERCHANT_STATUS.ON_HOLD,
                label: <MerchantStatusTag statusId={MERCHANT_STATUS.ON_HOLD} />,
              },
              {
                value: MERCHANT_STATUS.ACTIVE,
                label: <MerchantStatusTag statusId={MERCHANT_STATUS.ACTIVE} />,
              },
            ]}
          />

          <DatePicker.RangePicker
            className="min-w-32"
            allowClear
            defaultValue={[
              queries.fromDate ? dayjs(queries.fromDate) : null,
              queries.toDate ? dayjs(queries.toDate) : null,
            ]}
            onChange={(value) => {
              navigate({
                search: {
                  ...queries,
                  fromDate: value?.[0]?.valueOf(),
                  toDate: value?.[1]?.valueOf(),
                },
              });
            }}
            format={"DD/MM/YYYY"}
          />
          <Input.Search
            placeholder="Search..."
            allowClear
            className="min-w-32 md:w-48"
            onSearch={(value) => {
              navigate({
                search: {
                  ...queries,
                  search: value,
                },
              });
            }}
          />

          <Button icon={<ReloadOutlined />} onClick={() => refetch()} />
        </div>

        <Divider />

        <Table
          rowKey={"id"}
          loading={isLoading}
          dataSource={transactions?.data || []}
          columns={columns}
          pagination={{
            current: queries?.page || 1,
            pageSize: queries?.limit || 10,
            total: transactions?.total,
            onChange: (page, pageSize) => {
              navigate({
                search: {
                  ...queries,
                  page,
                  limit: pageSize,
                },
              });
            },
          }}
          scroll={{ x: "max-content" }}
        />
      </Card>

      <UnlockTransactionModal
        open={!!selectedTransaction}
        data={selectedTransaction}
        onClose={() => {
          setSelectedTransaction(null);
          setSelectedWallet(null);
        }}
        wallet={selectedWallet}
        onSuccess={() => {
          setSelectedTransaction(null);
          setSelectedWallet(null);
          refetch();
        }}
      />
    </>
  );
};

export default WalletTransactionsListPage;
