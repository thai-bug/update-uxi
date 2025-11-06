import { useGetPayoutDetailQuery } from "@/hooks/finance";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { getRouteApi } from "@tanstack/react-router";
import { Card, Collapse, CollapseProps, Typography } from "antd";
import { useMemo } from "react";
import PayoutHistoriesList from "./components/PayoutHistoriesList";
import PayoutGeneralInfo from "./components/PayoutGeneralInfo";

const routeApi = getRouteApi("/_authenticated/$slug/finance/payouts/$code/");

const PayoutDetailPage = () => {
  const { code, slug } = routeApi.useParams();

  const { data: store, isLoading: isLoadingStore } = useGetStoreDetailQuery(
    slug,
    {
      refetchOnWindowFocus: false,
      enabled: !!slug,
    }
  );

  const { data: payout, isLoading } = useGetPayoutDetailQuery(
    code,
    {
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    return [
      {
        key: "general-info",
        label: <Typography.Text strong>General Info</Typography.Text>,
        children: <PayoutGeneralInfo data={payout} />,
      },
      {
        key: "histories",
        label: <Typography.Text strong>Histories</Typography.Text>,
        children: <PayoutHistoriesList payoutCode={code} />,
      },
    ];
  }, [code, payout]);

  return (
    <Card title={`Payout ${code}`} loading={isLoading || isLoadingStore}>
      <Collapse
        items={collapseItems}
        defaultActiveKey={["general-info", "histories"]}
      />
    </Card>
  );
};

export default PayoutDetailPage;
