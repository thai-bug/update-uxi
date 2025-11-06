import { Button, Card, Collapse, CollapseProps, Typography } from "antd";
import OrderOverview from "./components/OrderOverview";
import TransactionDetail from "./components/TransactionDetail";
import OrderItems from "./components/OrderItems";
import OrderHistories from "./components/OrderHistories";

import {
  CarryOutOutlined,
  EditOutlined,
  RedoOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo } from "react";
import ShippingOrderInfo from "./components/ShippingOrderInfo";
import { dayjs } from "@/utils/dayjs";
import { getRouteApi, Link } from "@tanstack/react-router";
import { useGetStoreDetailQuery } from "@/hooks/store";
import {
  useGetOrderDetailQuery,
  useGetOrderHistoriesQuery,
} from "@/hooks/order";
import NotFound from "@/components/errors/NotFound";
import { BUSINESS_TYPE, MERCHANT_STATUS } from "@/utils/enums";
import { useGetShippingOrderStatusHistoriesQuery } from "@/hooks/shipping";
import { ORDER_TYPE } from "@/services/order/order.enum";
import RetailOrderInfo from "./components/RetailOrderInfo";
import { RoutesState } from "@/states/route.state";
import { useSetRecoilState } from "recoil";

const routeApi = getRouteApi("/_authenticated/$slug/orders/$code/");

function OrderDetailPage() {
  const setRoutesPath = useSetRecoilState(RoutesState);
  const { slug, code } = routeApi.useParams();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
    enabled: !!slug,
  });

  const { data, isFetched, isError, isLoading, refetch } =
    useGetOrderDetailQuery(
      code,
      { storeSlug: slug },
      {
        refetchOnWindowFocus: false,
        enabled: !!code && !!store,
      }
    );

  const {
    // data: orderHistories,
    // refetch: refetchOrderHistories,
    isFetching: fetchingHistories,
  } = useGetOrderHistoriesQuery(
    data?.code as string,
    {
      storeSlug: slug,
    },
    {
      refetchOnWindowFocus: false,
      enabled:
        !!data?.code &&
        !!slug &&
        store?.businessType === BUSINESS_TYPE.RESTAURANT,
    }
  );

  const { data: shippingStatusHistories, refetch: refetchShippingHistories } =
    useGetShippingOrderStatusHistoriesQuery(
      data?.shipping?.code as string,
      { storeId: store?.id },
      {
        enabled:
          !!data?.shipping?.code &&
          [BUSINESS_TYPE.FULFILLMENT, BUSINESS_TYPE.RETAIL]?.includes(
            store?.businessType as BUSINESS_TYPE
          ) &&
          !!store?.id,
      }
    );

  const sortedShippingStatusHistories = useMemo(() => {
    return shippingStatusHistories?.sort((a: any, b: any) =>
      dayjs(a.changedAt).isAfter(dayjs(b.changedAt)) ? -1 : 1
    );
  }, [shippingStatusHistories]);

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    const init: CollapseProps["items"] = [
      {
        label: (
          <span>
            <Typography.Text strong>General info</Typography.Text>
          </span>
        ),
        children: <OrderOverview order={data} refetch={refetch} />,
        key: "general",
      },
      {
        label: (
          <span>
            <Typography.Text strong>Transaction</Typography.Text>
          </span>
        ),
        children: <TransactionDetail transaction={data?.transaction} />,
        key: "transaction",
      },
    ];

    switch (store?.businessType) {
      case BUSINESS_TYPE.RESTAURANT:
        init.push({
          label: <Typography.Text strong>Items</Typography.Text>,
          children: <OrderItems products={data?.food?.products || []} />,
          key: "order-items",
        });

        // if (data?.type === ORDER_TYPE.DELIVERY) {
        //   init.push({
        //     label: (
        //       <span>
        //         <Typography.Text strong>Delivery info</Typography.Text>
        //       </span>
        //     ),
        //     key: "delivery-info",
        //     children: <DeliveryOrder delivery={data?.delivery as IDelivery} />,
        //   });
        // }

        break;

      case BUSINESS_TYPE.RETAIL:
        init.push({
          label: (
            <span>
              <Typography.Text strong>Retail Info</Typography.Text>
            </span>
          ),
          children: <RetailOrderInfo data={data?.retail} />,
          key: "retail-info",
        });

        break;

      case BUSINESS_TYPE.FULFILLMENT:
        init.push({
          label: (
            <span>
              <Typography.Text strong>Shipping info</Typography.Text>
            </span>
          ),
          children: <ShippingOrderInfo data={data?.shipping} />,
          key: "shipping-info",
        });

        init.push({
          label: (
            <span>
              <Typography.Text strong>Shipping histories</Typography.Text>
            </span>
          ),
          children: (
            <OrderHistories
              histories={sortedShippingStatusHistories || []}
              type="shipping"
            />
          ),
          key: "order-histories",
          extra: (
            <Button
              onClick={(event) => {
                event.stopPropagation();
                refetchShippingHistories();
              }}
              size="small"
              loading={fetchingHistories}
              icon={<RedoOutlined className="hover:rotate-90 transition-all" />}
            />
          ),
        });
        break;
    }

    return init;
  }, [
    data,
    fetchingHistories,
    refetch,
    refetchShippingHistories,
    sortedShippingStatusHistories,
    store?.businessType,
  ]);

  useEffect(() => {
    setRoutesPath([
      {
        path: `/${slug}/orders`,
        name: "Orders",
      },
      {
        name: `${code}`,
      },
    ]);
  }, [code, setRoutesPath, slug]);

  if (isFetched && isError) {
    return <NotFound />;
  }

  return (
    <div className="container mx-auto">
      <Card
        loading={isLoading}
        title={<Typography.Text strong>Order {data?.code}</Typography.Text>}
        extra={
          <div className="flex gap-2">
            {data?.type === ORDER_TYPE.RETAIL &&
              data?.status === MERCHANT_STATUS.PROCESSING && (
                <Link to={`/${slug}/orders/${data?.code}/edit`}>
                  <Button
                    size="small"
                    icon={<CarryOutOutlined />}
                    type="primary"
                  >
                    Fulfill items
                  </Button>
                </Link>
              )}
            {data?.type === ORDER_TYPE.SHIPPING && (
              <Link to={`/${slug}/orders/${data?.code}/edit`}>
                <Button size="small" icon={<EditOutlined />} type="primary" />
              </Link>
            )}

            <Button
              size="small"
              icon={<ReloadOutlined />}
              onClick={() => refetch()}
            />
          </div>
        }
      >
        <Collapse
          defaultActiveKey={[
            "general",
            "transaction",
            "order-items",
            "shipping-info",
            "order-histories",
            "delivery",
            "delivery-info",
            "retail-info",
          ]}
          items={collapseItems}
        />
      </Card>
    </div>
  );
}

export default OrderDetailPage;
