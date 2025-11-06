import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetPayoutsListQuery } from "@/hooks/finance";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { dayjs } from "@/utils/dayjs";
import { BUSINESS_TYPE, MERCHANT_STATUS } from "@/utils/enums";
import { PlusCircleOutlined, ReloadOutlined } from "@ant-design/icons";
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
import CreatePayoutModal from "./components/CreatePayoutModal";
import { convertNumberWithCommas } from "@/utils/string";
import CurrentBalance from "./components/CurrentBalance.tsx";

const routeApi = getRouteApi("/_authenticated/$slug/finance/payouts/");

const PayoutsListPage = () => {
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const [openCreate, setOpenCreate] = useState(false);

  const { data: store, isLoading: isLoadingStore } = useGetStoreDetailQuery(
    slug,
    {
      refetchOnWindowFocus: false,
      enabled: !!slug,
    }
  );

  const {
    data: payouts,
    isLoading,
    refetch,
  } = useGetPayoutsListQuery(
    {
      storeId: store?.id,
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
          return (
            <Typography.Link
              href={`/${slug}/finance/payouts/${value}`}
              target="_blank"
              copyable
            >
              {value}
            </Typography.Link>
          );
        },
      },
      {
        title: "Amount",
        dataIndex: "amount",
        render(value: number) {
          return (
            <Typography.Text>
              {convertNumberWithCommas((value || 0) / 100)}
            </Typography.Text>
          );
        },
      },
      {
        title: "Fees",
        dataIndex: "fees",
        render(value: number) {
          return (
            <Typography.Text>
              {convertNumberWithCommas((value || 0) / 100)}
            </Typography.Text>
          );
        },
      },
      {
        title: "Status",
        dataIndex: "status",
        render(value: any) {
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
    ];
  }, [slug]);

  return (
    <>
      <Card title="Payouts">
        {[BUSINESS_TYPE.RETAIL, BUSINESS_TYPE.RESTAURANT].includes(
          store?.businessType as BUSINESS_TYPE
        ) && (
          <>
            <CurrentBalance />
            <Divider />
          </>
        )}

        <div className="flex justify-between items-center">
          <Button
            icon={<PlusCircleOutlined />}
            onClick={() => setOpenCreate(true)}
          >
            Create
          </Button>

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
                  value: MERCHANT_STATUS.IN_REVIEW,
                  label: (
                    <MerchantStatusTag statusId={MERCHANT_STATUS.IN_REVIEW} />
                  ),
                },
                {
                  value: MERCHANT_STATUS.ACTIVE,
                  label: (
                    <MerchantStatusTag statusId={MERCHANT_STATUS.ACTIVE} />
                  ),
                },
                {
                  value: MERCHANT_STATUS.REJECTED,
                  label: (
                    <MerchantStatusTag statusId={MERCHANT_STATUS.REJECTED} />
                  ),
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
              className="w-full md:w-1/4"
              placeholder="Search..."
              allowClear
              defaultValue={queries.search}
              onSearch={(value) =>
                navigate({ search: { ...queries, search: value } })
              }
            />

            <Button icon={<ReloadOutlined />} onClick={() => refetch()} />
          </div>
        </div>

        <br />

        <Table
          rowKey={"code"}
          loading={isLoading || isLoadingStore}
          dataSource={payouts?.data || []}
          columns={columns}
          pagination={{
            current: queries.page,
            pageSize: queries.limit,
            onChange: (page, limit) => {
              navigate({
                search: {
                  ...queries,
                  page,
                  limit,
                },
              });
            },
          }}
        />
      </Card>

      <CreatePayoutModal
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onSuccess={() => {
          setOpenCreate(false);
          refetch?.();
        }}
      />
    </>
  );
};

export default PayoutsListPage;
