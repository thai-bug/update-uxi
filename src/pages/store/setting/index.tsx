import { useGetStoreDetailQuery } from "@/hooks/store";
import { BUSINESS_TYPE } from "@/utils/enums";
import { getRouteApi } from "@tanstack/react-router";
import { Card, Tabs, TabsProps } from "antd";
import { useMemo } from "react";
import VerifiedProfileSetting from "./components/VerifiedProfileSetting";
import { useWindowSize } from "usehooks-ts";
import BankAccounts from "./components/BankAccount";
import ShippingDeliverySetting from "./components/ShippingDeliverySetting";
import PaymentMethodsSetting from "./components/PaymentMethodsSetting";
import ShippingCouriersSetting from "./components/ShippingCouriersSetting";
import BusinessHourSetting from "./components/BusinessHourSetting";
import GeneralSetting from "./components/GeneralSetting";

const routeApi = getRouteApi("/_authenticated/$slug/setting/");

const SettingPage = () => {
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const { width } = useWindowSize({
    debounceDelay: 100,
  });
  const { data: store, refetch } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const tabItems = useMemo(() => {
    const initItems: TabsProps["items"] = [
      {
        label: "General",
        key: "general",
        children: <GeneralSetting />,
      },
    ];

    if (
      [
        BUSINESS_TYPE.GROCERY,
        BUSINESS_TYPE.RESTAURANT,
        BUSINESS_TYPE.RETAIL,
        BUSINESS_TYPE.FULFILLMENT,
      ].includes(store?.businessType as BUSINESS_TYPE)
    ) {
      if (store?.setting?.kycStatus !== "VERIFIED") {
        initItems.push({
          label: "Verify profile",
          key: "verify-profile",
          children: <VerifiedProfileSetting onReload={refetch} />,
        });
      }

      initItems.push(
        {
          label: "Bank account",
          key: "bank-account",
          children: <BankAccounts />,
        },
        {
          label: "Payment methods",
          key: "payment-methods",
          children: <PaymentMethodsSetting />,
        }
      );
    }

    if (store?.businessType === BUSINESS_TYPE.RETAIL) {
      initItems.push(
        {
          label: "Shipping and delivery",
          key: "shipping_and-delivery",
          children: <ShippingDeliverySetting />,
        },
        {
          label: "Shipping couriers",
          key: "shipping-couriers",
          children: <ShippingCouriersSetting />,
        }
      );
    }

    if (store?.businessType === BUSINESS_TYPE.RESTAURANT) {
      initItems.push({
        label: "Business hours",
        key: "business-hours",
        children: <BusinessHourSetting />,
      });
    }

    return initItems;
  }, [refetch, store?.businessType, store?.setting?.kycStatus]);

  return (
    <Card title="Store Setting">
      <Tabs
        activeKey={queries?.tab || "verify-profile"}
        tabPosition={width >= 900 ? "left" : "top"}
        items={tabItems}
        className="[&_.epis-table-cell]:!p-2 md:[&_.epis-table-cell]:!p-4 [&_.epis-table-cell]:!text-[12px] md:[&_.epis-table-cell]:!text-[14px]"
        onChange={(e) => {
          navigate({
            search: {
              ...queries,
              tab: e,
            },
          });
        }}
      />
    </Card>
  );
};

export default SettingPage;
