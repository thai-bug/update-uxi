import {
  useGetTransferHistoriesQuery,
  useGetTransfersQuery,
} from "@/hooks/store";
import { convertNumberWithCommas } from "@/utils/string";
import { PlusCircleOutlined } from "@ant-design/icons";
import { getRouteApi } from "@tanstack/react-router";
import { Button, Input, Select, Table, TableProps, Typography } from "antd";
import dayjs from "dayjs";
import { useMemo, useState } from "react";
import { useDebounceCallback } from "usehooks-ts";
import CreateBankTransferModalModal from "./CreateBankTransferModal";
import { CurrentStoreState } from "@/services/store/store.state";
import { useRecoilValue } from "recoil";
import { BUSINESS_TYPE } from "@/utils/enums";
// import { useGetBankTransferTransactions } from "@/hooks/finance";
// import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
// import ConfirmBankTransferModal from "./ConfirmBankTransferModal";

const routeApi = getRouteApi("/_authenticated/$slug/finance/bank-transfer/");

export const TransactionsList = () => {
  const store = useRecoilValue(CurrentStoreState);
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  // const [selectedBankTransfer, setSelectedBankTransfer] = useState<any>(null);

  const [isShow, setIsShow] = useState(false);
  const [searchTransfer, setSearchTransfer] = useState<string>(queries.email);
  const searchTransferDebounceCallback = useDebounceCallback(
    setSearchTransfer,
    800
  );

  const { data: transfers } = useGetTransfersQuery(
    {
      storeId: store?.id as string,
      email: searchTransfer,
      limit: 10,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id && store?.businessType !== BUSINESS_TYPE.RESTAURANT,
    }
  );

  const {
    data: transactions,
    isLoading,
    refetch,
  } = useGetTransferHistoriesQuery(
    {
      ...queries,
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store && store?.businessType !== BUSINESS_TYPE.RESTAURANT,
    }
  );

  // const {
  //   data: bankTransferTransactions,
  //   isLoading: isLoadingBankTransferTransactions,
  // } = useGetBankTransferTransactions(
  //   {
  //     ...queries,
  //     storeId: store?.id,
  //   },
  //   {
  //     refetchOnWindowFocus: false,
  //     enabled: !!store && store?.businessType === BUSINESS_TYPE.RESTAURANT,
  //   }
  // );

  const columns: TableProps["columns"] = useMemo(() => {
    const initColumns = [
      {
        title: "Code",
        dataIndex: "code",
        render(value: any, record: any) {
          return (
            <Typography.Text copyable>{value || record?.id}</Typography.Text>
          );
        },
      },
      {
        title: "Amount",
        dataIndex: "amount",
        key: "amount",
        render(data: any, record: any) {
          return (
            convertNumberWithCommas(Number(data) / 100) +
            ` (${record?.currency})`
          );
        },
      },
      {
        title: "Received Amount",
        dataIndex: "receivedAmount",
        render(value: number, record: any) {
          return (
            convertNumberWithCommas(Number(value || 0) / 100) +
            ` (${record?.currency})`
          );
        },
      },
    ];

    if (store?.businessType === BUSINESS_TYPE.FULFILLMENT) {
      initColumns.push({
        title: "Name",
        dataIndex: "name",
        key: "name",
        render(value: string, record: any) {
          return value || record?.email;
        },
      });
    }

    if (store?.businessType === BUSINESS_TYPE.RESTAURANT) {
      initColumns.push({
        title: "Reference",
        dataIndex: "reference_id",
        key: "reference",
        render(value: string) {
          return value;
        },
      });
    }

    initColumns.push(
      {
        title: "Created At",
        dataIndex: "createdAt",
        key: "createdAt",
        render(value: string, record: any) {
          return value
            ? dayjs(value).format("DD/MM/YYYY HH:mm:ss")
            : dayjs(record?.created_at).format("DD/MM/YYYY HH:mm:ss");
        },
      }
      // {
      //   dataIndex: "code",
      //   key: "actions",
      //   render(_: any, record: any) {
      //     if (record?.status === MERCHANT_STATUS.WAITING_CONFIRM) {
      //       return (
      //         <Button onClick={() => setSelectedBankTransfer(record)}>
      //           Confirm
      //         </Button>
      //       );
      //     }
      //     return <></>;
      //   },
      // }
    );

    return initColumns;
  }, [store?.businessType]);

  // const data = useMemo(() => {
  //   if (store?.businessType === BUSINESS_TYPE.RESTAURANT) {
  //     return bankTransferTransactions?.data || [];
  //   }

  //   if (transactions?.data?.length) {
  //     return transactions?.data;
  //   }

  //   return [];
  // }, [bankTransferTransactions?.data, store?.businessType, transactions?.data]);

  return (
    <>
      <div className="flex justify-between mb-2">
        <div>
          {store?.businessType !== BUSINESS_TYPE.RESTAURANT && (
            <Button
              type="primary"
              icon={<PlusCircleOutlined />}
              onClick={() => setIsShow(true)}
            >
              Add transaction
            </Button>
          )}
        </div>

        <div className="flex justify-between gap-2 w-1/3">
          <Select
            className="w-1/2"
            showSearch
            onSearch={searchTransferDebounceCallback}
            allowClear
            onChange={(value) => {
              navigate({
                search: {
                  ...queries,
                  email: value,
                  page: 1,
                },
              });
            }}
            value={queries.email}
            placeholder="Select email"
            options={transfers?.data.map((item: any) => ({
              label: `${item.email} (${item.currency})`,
              value: item.email,
            }))}
            filterOption={false}
          />
          <Input.Search
            className="w-1/2"
            placeholder="Search..."
            onSearch={(value) =>
              navigate({ search: { ...queries, search: value, page: 1 } })
            }
            defaultValue={queries.search}
          />
        </div>
      </div>

      <Table
        rowKey={"id"}
        columns={columns}
        loading={isLoading}
        dataSource={transactions?.data}
        pagination={{
          current: queries.page,
          pageSize: queries.limit,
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
      />

      <CreateBankTransferModalModal
        open={isShow}
        onClose={() => {
          setIsShow(false);
          refetch();
        }}
        onSuccess={() => {
          refetch();
        }}
      />
      {/* 
      <ConfirmBankTransferModal
        data={data}
        onSuccess={() => {
          refetch();
        }}
        onCancel={() => setSelectedBankTransfer(null)}
      /> */}
    </>
  );
};
