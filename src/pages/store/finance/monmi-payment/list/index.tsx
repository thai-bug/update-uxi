import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { useGetTransactionsQuery } from "@/hooks/transaction";
import { dayjs } from "@/utils/dayjs";
import { convertNumberWithCommas } from "@/utils/string";
import {
  CloudUploadOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { getRouteApi, Link } from "@tanstack/react-router";
import {
  Alert,
  Button,
  Card,
  Input,
  message,
  Select,
  Table,
  TableProps,
  Typography,
} from "antd";
import { useMemo, useState } from "react";
import CreateTransactionModal from "../../components/CreateTransactionModal";
import { BUSINESS_TYPE, MERCHANT_STATUS } from "@/utils/enums";
import { useMutation } from "@tanstack/react-query";
import { getTransactionPaymentLink } from "@/services/transaction/transaction.api";
import PaymentLinkModal from "../../components/PaymentLinkModal";

const routeApi = getRouteApi("/_authenticated/$slug/finance/monmi-payments/");

const MonmiPaymentPage = () => {
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const [isShow, setIsShow] = useState(false);
  const [paymentLink, setPaymentLink] = useState<any>();

  const { data: store, refetch: refetchStore } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const {
    data: transactions,
    isLoading,
    refetch,
  } = useGetTransactionsQuery(
    {
      ...queries,
      storeId: store?.id,
      resource: "STORE_PAYMENT",
    },
    {
      refetchOnWindowFocus: false,
    }
  );

  const getPaymentLinkMutation = useMutation({
    mutationFn: getTransactionPaymentLink,
    onSuccess: (data, { code }) => {
      setPaymentLink({
        code: code,
        paymentLink: data,
      });
    },
    onError: (error: any) => {
      message.error(
        error?.response?.data?.message || "Get transaction link failed"
      );
    },
  });

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "Code",
        dataIndex: "code",
        render(value: string) {
          return (
            <Link to={`/$slug/finance/monmi-payments/${value}`}>
              <Typography.Link copyable>{value}</Typography.Link>
            </Link>
          );
        },
        fixed: "left",
        width: 160,
      },
      {
        title: "Transaction ID",
        dataIndex: "partnerTransactionId",
        render(value: string) {
          return value && <Typography.Text copyable>{value}</Typography.Text>;
        },
      },
      {
        title: "Amount",
        dataIndex: "amount",
        render(value: string, record: any) {
          return (
            convertNumberWithCommas(Number(value) / 100) +
            ` (${record?.currency})`
          );
        },
      },
      {
        title: "Status",
        dataIndex: "status",
        render(value: number) {
          return <MerchantStatusTag statusId={value} />;
        },
      },
      {
        title: "Payer",
        dataIndex: "metadata",
        key: "payer",
        render(value: any) {
          return value?.payer?.email;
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
        key: "action",
        render(value: string, record: any) {
          return (
            <>
              {![
                MERCHANT_STATUS.PAID,
                MERCHANT_STATUS.CANCELLED,
                MERCHANT_STATUS.REFUNDED,
              ].includes(record?.status) && (
                <Button
                  onClick={() => {
                    getPaymentLinkMutation.mutate({
                      code: value,
                      queries: {
                        storeId: store?.id,
                      },
                    });
                  }}
                  disabled={getPaymentLinkMutation.isPending}
                >
                  Link
                </Button>
              )}
            </>
          );
        },
      },
    ];
  }, [getPaymentLinkMutation, store?.id]);

  if (
    [BUSINESS_TYPE.RESTAURANT].includes(store?.businessType as BUSINESS_TYPE)
  ) {
    return <>Not supported</>;
  }

  if (
    store?.businessType === BUSINESS_TYPE?.RETAIL &&
    store?.setting?.kycStatus !== "VERIFIED"
  ) {
    return (
      <Card title="Monmi Payment">
        <Alert
          className="
          w-full p-2 md:p-5
          [&_.epis-alert-icon]:text-[20px] md:[&_.epis-alert-icon]:text-[24px]
          [&_.epis-alert-message]:text-[14px] md:[&_.epis-alert-message]:text-[18px]
          [&_.epis-alert-description]:text-[12px] md:[&_.epis-alert-description]:text-[16px]
        "
          message="Verify business profile"
          description="The store's profile is not verified. Please verify it first."
          type="warning"
          showIcon
        />
        <div className="flex gap-2">
          <Button
            className="text-[12px] md:text-[16px] p:3 md:p-5"
            color={"primary" as any}
            variant="dashed"
            icon={<ReloadOutlined />}
            onClick={() => refetchStore()}
          >
            Reload
          </Button>{" "}
          {![MERCHANT_STATUS.IN_REVIEW].includes(store?.statusId) && (
            <Link to="/$slug/kyc">
              <Button
                className="text-[12px] md:text-[16px] p:3 md:p-5"
                color="default"
                variant="dashed"
                icon={<CloudUploadOutlined />}
              >
                Verify
              </Button>
            </Link>
          )}
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card title="Monmi Payment">
        <div className="md:flex md:justify-between mb-2">
          <Button icon={<PlusCircleOutlined />} onClick={() => setIsShow(true)}>
            Add transaction
          </Button>
          <div className="md:flex justify-between items-center gap-2 w-1/2">
            <Select
              className="md:w-1/3"
              placeholder="Select status"
              options={[
                {
                  label: (
                    <MerchantStatusTag statusId={MERCHANT_STATUS.INITIALIZED} />
                  ),
                  value: MERCHANT_STATUS.INITIALIZED,
                },
                {
                  label: (
                    <MerchantStatusTag statusId={MERCHANT_STATUS.FAILED} />
                  ),
                  value: MERCHANT_STATUS.FAILED,
                },
                {
                  label: <MerchantStatusTag statusId={MERCHANT_STATUS.PAID} />,
                  value: MERCHANT_STATUS.PAID,
                },
              ]}
              allowClear
              defaultValue={queries.status}
              onChange={(value) =>
                navigate({ search: { ...queries, status: value, page: 1 } })
              }
            />
            <Input.Search
              className="w-3/4"
              placeholder="Search..."
              onSearch={(value) =>
                navigate({ search: { ...queries, search: value, page: 1 } })
              }
              defaultValue={queries.search}
            />
            <Button icon={<ReloadOutlined />} onClick={() => refetch()} />
          </div>
        </div>

        <Table
          rowKey={"id"}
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
      </Card>

      <CreateTransactionModal
        open={isShow}
        onClose={() => {
          setIsShow(false);
          refetch();
        }}
      />

      <PaymentLinkModal
        open={!!paymentLink}
        data={paymentLink}
        onClose={() => setPaymentLink(null)}
      />
    </>
  );
};

export default MonmiPaymentPage;
