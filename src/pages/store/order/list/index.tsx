import MerchantStatusTag from "@/components/helpers/MerchantStatusTag";
import RetailStatusTag from "@/components/helpers/RetailStatusTag";
import ShippingStatusTag from "@/components/helpers/ShippingStatusTag";
import { useGetOrdersQuery } from "@/hooks/order";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { ORDER_TYPE } from "@/services/order/order.enum";
import { IOrder } from "@/services/order/order.type";

import { dayjs } from "@/utils/dayjs";
import { BUSINESS_TYPE, MERCHANT_STATUS } from "@/utils/enums";
import { convertNumberWithCommas } from "@/utils/string";
import { PlusCircleOutlined, ReloadOutlined } from "@ant-design/icons";
import { getRouteApi, Link } from "@tanstack/react-router";
import {
  Button,
  Card,
  DatePicker,
  Divider,
  Input,
  Table,
  TableProps,
  Typography,
} from "antd";
import { cloneDeep } from "lodash";
import { useMemo } from "react";
import { useWindowSize } from "usehooks-ts";

const routeApi = getRouteApi("/_authenticated/$slug/orders/");

const OrdersListPage = () => {
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const { width } = useWindowSize({
    debounceDelay: 100,
  });
  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const {
    data: orders,
    isLoading,
    refetch,
  } = useGetOrdersQuery(
    {
      ...queries,
      storeSlug: slug,
      storeId: store?.id,
      isGettingTransaction: store?.businessType === BUSINESS_TYPE.RETAIL,
    },
    {
      enabled: !!slug && !!store?.id,
      refetchOnWindowFocus: false,
    }
  );

  const columns: TableProps["columns"] = useMemo(() => {
    const initialColumns: any[] = [
      {
        title: "Code",
        dataIndex: "code",
        render(value: string) {
          return (
            <Typography.Link
              href={`/${slug}/orders/${value}`}
              copyable
              target="_blank"
            >
              {value}
            </Typography.Link>
          );
        },
        ...(width >= 768 ? { width: 300 } : {}),
        ...(width >= 768 ? { fixed: "left" } : {}),
      },
    ];

    if (store?.businessType === BUSINESS_TYPE.FULFILLMENT) {
      initialColumns.push(
        {
          dataIndex: "shipping",
          title: "Provider Tracking Number",
          key: "providerTrackingNumber",
          render(_: any, record: any) {
            return record?.shipping?.providerTrackingNumber;
          },
        },
        {
          dataIndex: "trackingCode",
          title: "Tracking code",
          render: (_: any, record: IOrder) => {
            return (
              <Typography.Text copyable>
                {record?.shipping?.code}
              </Typography.Text>
            );
          },
        }
      );
    }

    initialColumns.push(
      {
        title: "Type",
        dataIndex: "type",
      },
      {
        title: `Amount (${store?.currency || "AUD"})`,
        dataIndex: "total",
        render: (total: number, record: any) => {
          switch (record?.type) {
            case ORDER_TYPE.SHIPPING:
              return `${convertNumberWithCommas(+record?.shipping?.rate?.total_charge)}`;

            case ORDER_TYPE.RETAIL:
              return `${convertNumberWithCommas(+(total / 100))}`;
          }
          return `${convertNumberWithCommas(+(total / 100))}`;
        },
      },
      {
        title: "Status",
        dataIndex: "status",
        render: (status: MERCHANT_STATUS, record: any) => {
          switch (record?.type) {
            case ORDER_TYPE.SHIPPING:
              return <ShippingStatusTag status={record?.shipping?.status} />;

            case ORDER_TYPE.RETAIL:
              if (record?.retail?.status) {
                return <RetailStatusTag status={record?.retail?.status} />;
              } else {
                return <MerchantStatusTag statusId={record?.status} />;
              }

            default:
              return <MerchantStatusTag statusId={status} />;
          }
        },
      }
    );

    if (store?.businessType === BUSINESS_TYPE.RETAIL) {
      initialColumns.push({
        title: "Is Paid",
        dataIndex: "status",
        key: "isPaid",
        render: (_: any, record: any) => {
          return <MerchantStatusTag statusId={record?.transaction?.status} />;
        },
      });
    }

    initialColumns.push({
      title: "Created at",
      dataIndex: "createdAt",
      render(total: string) {
        return dayjs(total).format("DD/MM/YYYY HH:mm:ss");
      },
    });

    return initialColumns;
  }, [slug, store?.businessType, store?.currency, width]);

  return (
    <Card
      title="Orders"
      className="[&_.epis-card-body]:p-4 md:[&_.epis-card-body]:p-6 [&_.epis-card-head]:p-4 md:[&_.epis-card-head]:p-6"
    >
      <div className="flex flex-col md:flex-row justify-start md:justify-between">
        <div className="mb-2 md:mb-0">
          {[BUSINESS_TYPE.FULFILLMENT, BUSINESS_TYPE.RESTAURANT].includes(
            store?.businessType as BUSINESS_TYPE
          ) && (
            <Link to={`/$slug/orders/create`} replace>
              <Button icon={<PlusCircleOutlined />}>Create order</Button>
            </Link>
          )}
        </div>
        <div className="flex gap-2 justify-between">
          <DatePicker.RangePicker
            placeholder={["Start Date", "End Date"]}
            format={"DD/MM/YYYY"}
            defaultValue={
              queries?.["fromDate"]
                ? [dayjs(+queries?.["fromDate"]), dayjs(+queries?.["toDate"])]
                : undefined
            }
            onCalendarChange={(value: any) => {
              const [startDate, endDate] = value;

              const startDateString = startDate
                ? startDate?.startOf("day").valueOf()
                : null;

              const endDateString = endDate
                ? endDate?.endOf("day").valueOf()
                : null;

              const clonedQueries = cloneDeep(queries);

              if (!startDateString) {
                clonedQueries.fromDate = undefined;
              } else {
                clonedQueries.fromDate = startDateString;
              }

              if (!endDateString) {
                clonedQueries.toDate = undefined;
              } else {
                clonedQueries.toDate = endDateString;
              }

              navigate({
                search: {
                  ...queries,
                  ...clonedQueries,
                },
              });
            }}
            allowClear
          />

          <Input.Search
            placeholder="Search..."
            defaultValue={queries?.search}
            className=" w-1/2"
            onSearch={(e) =>
              navigate({
                search: {
                  ...queries,
                  page: 1,
                  search: e,
                },
              })
            }
          />

          <Button icon={<ReloadOutlined />} onClick={() => refetch()} />
        </div>
      </div>

      <Divider />

      <Table
        rowKey={"code"}
        className="[&_.epis-table-cell]:!p-2 md:[&_.epis-table-cell]:!p-4 [&_.epis-table-cell]:!text-[12px] md:[&_.epis-table-cell]:!text-[14px]"
        loading={isLoading}
        columns={columns}
        dataSource={orders?.data || []}
        pagination={{
          total: orders?.total,
          onChange: (page, pageSize) => {
            navigate({
              search: {
                ...queries,
                page,
                limit: pageSize,
              },
            });
          },
          onShowSizeChange(_, size) {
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
  );
};

export default OrdersListPage;
