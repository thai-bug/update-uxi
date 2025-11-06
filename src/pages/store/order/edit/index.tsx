import { useGetStoreDetailQuery } from "@/hooks/store";
import { BUSINESS_TYPE } from "@/utils/enums";
import { getRouteApi } from "@tanstack/react-router";
import { Alert, Card } from "antd";
import { useCallback } from "react";
import ShippingOrderPage from "../components/shipping";
import RetailStoreOrder from "../components/retail";

const routeApi = getRouteApi("/_authenticated/$slug/orders/$code/edit");

const EditOrderPage = () => {
  const { slug, code } = routeApi.useParams();
  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const renderEditOrder = useCallback(() => {
    switch (store?.businessType) {
      case BUSINESS_TYPE.FULFILLMENT:
        return <ShippingOrderPage isEdit code={code} />;

      case BUSINESS_TYPE.RETAIL:
        return <RetailStoreOrder isEdit code={code} />;

      default:
        return (
          <Alert message="Not support for store" type="warning" showIcon />
        );
    }
  }, [code, store?.businessType]);

  return <Card>{renderEditOrder()}</Card>;
};

export default EditOrderPage;
