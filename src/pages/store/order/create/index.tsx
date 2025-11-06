import { useGetStoreDetailQuery } from "@/hooks/store";
import { BUSINESS_TYPE } from "@/utils/enums";
import { getRouteApi } from "@tanstack/react-router";
import { Alert, Card } from "antd";
import { useCallback } from "react";
import ShippingOrderPage from "../components/shipping";
import RestaurantOrderPage from "../components/restaurant";
import RetailStoreOrder from "../components/retail";

const routeApi = getRouteApi("/_authenticated/$slug/orders/create");

const CreateOrderPage = () => {
  const { slug } = routeApi.useParams();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const renderCreateOrder = useCallback(() => {
    switch (store?.businessType) {
      case BUSINESS_TYPE.FULFILLMENT: {
        return <ShippingOrderPage isCreate />;
      }

      case BUSINESS_TYPE.RESTAURANT: {
        return <RestaurantOrderPage isCreate />;
      }

      case BUSINESS_TYPE.RETAIL: {
        return <RetailStoreOrder isCreate />;
      }

      default:
        return (
          <Alert message="Not support for store" type="warning" showIcon />
        );
    }
  }, [store?.businessType]);

  return <Card>{renderCreateOrder()}</Card>;
};

export default CreateOrderPage;
