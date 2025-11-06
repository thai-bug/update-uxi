import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetWalletTransactionsQuery } from "@/hooks/finance";
import { CurrentStoreState } from "@/services/store/store.state";
import { dayjs } from "@/utils/dayjs";
import { MERCHANT_STATUS } from "@/utils/enums";
import { convertNumberWithCommas } from "@/utils/string";
import { getRouteApi } from "@tanstack/react-router";
import {
  Button,
  DatePicker,
  Select,
  Table,
  TableProps,
  Typography,
} from "antd";
import { FC, useMemo, useState } from "react";
import { useRecoilValue } from "recoil";
import UnlockTransactionModal from "../../components/UnlockTransactionModal";
import { ReloadOutlined, UnlockOutlined } from "@ant-design/icons";

interface WalletTransactionsListProps {
  wallet?: any;
}

const routeApi = getRouteApi("/_authenticated/$slug/finance/wallets/$code/");

const WalletTransactionsList: FC<WalletTransactionsListProps> = ({
  wallet,
}) => {
  const store = useRecoilValue(CurrentStoreState);

  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);

  const {
    data: transactions,
    isLoading,
    refetch,
  } = useGetWalletTransactionsQuery(
    {
      ...queries,
      storeId: store?.id,
      walletId: wallet?.id,
      isGettingWallet: true,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!wallet && !!wallet?.virtualAccountId,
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
        title: `Received Amount (${wallet?.currency})`,
        dataIndex: "receivedAmount",
        render(value: number) {
          return convertNumberWithCommas(value / 100);
        },
      },
      {
        title: `Amount (${wallet?.currency})`,
        dataIndex: "amount",
        render(value: number) {
          return convertNumberWithCommas(value / 100);
        },
      },
      {
        title: `Fees (${wallet?.currency})`,
        dataIndex: "fees",
        render(value: number) {
          return convertNumberWithCommas(value / 100);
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
              record.status
            )
          ) {
            return (
              <Button
                icon={<UnlockOutlined />}
                color="green"
                variant="outlined"
                onClick={() => {
                  setSelectedTransaction(record);
                }}
              />
            );
          }
        },
      },
    ];
  }, [wallet?.currency]);

  return (
    <>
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

        <Button icon={<ReloadOutlined />} onClick={() => refetch()} />
      </div>

      <br />

      <Table
        rowKey="id"
        loading={isLoading}
        columns={columns}
        dataSource={transactions?.data || []}
        pagination={{
          total: transactions?.total,
          defaultCurrent: queries.page ? Number(queries.page) : 1,
          defaultPageSize: queries.limit ? Number(queries.limit) : 10,
          onChange: (page, pageSize) => {
            navigate({
              search: {
                ...queries,
                page,
                limit: pageSize,
              },
            });
          },
          onShowSizeChange: (_, size) => {
            navigate({
              search: {
                ...queries,
                page: 1,
                limit: size,
              },
            });
          },
        }}
        scroll={{ x: "max-content" }}
      />

      <UnlockTransactionModal
        open={!!selectedTransaction}
        data={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        wallet={wallet}
        onSuccess={() => {
          setSelectedTransaction(null);
          refetch();
        }}
      />
    </>
  );
};

export default WalletTransactionsList;
