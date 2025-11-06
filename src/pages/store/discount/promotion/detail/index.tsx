import { useGetPromotionDetailQuery } from "@/hooks/discount";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { RoutesState } from "@/states/route.state";
import { ReloadOutlined } from "@ant-design/icons";
import { getRouteApi } from "@tanstack/react-router";
import { Button, Card, Collapse, CollapseProps, Typography } from "antd";
import { useEffect, useMemo } from "react";
import { useSetRecoilState } from "recoil";
import PromotionGeneralInfo from "./components/PromotionGeneralInfo";
import PromotionUsageList from "../../components/PromotionUsageList";

const routeApi = getRouteApi(
  "/_authenticated/$slug/discount/promotions/$code/"
);

const PromotionDetailPage = () => {
  const setRoutePaths = useSetRecoilState(RoutesState);
  const { slug, code } = routeApi.useParams();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
    enabled: !!slug,
  });

  const {
    data: promotion,
    isLoading,
    isFetching,
    isRefetching,
    refetch,
  } = useGetPromotionDetailQuery(
    code,
    {
      storeId: store?.id as string,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id && !!code,
    }
  );

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    return [
      {
        key: "general-info",
        label: <Typography.Text strong>General info</Typography.Text>,
        children: <PromotionGeneralInfo data={promotion} />,
      },
      {
        key: "promotion-codes",
        label: <Typography.Text strong>Promotion codes</Typography.Text>,
        children: <PromotionUsageList promotionCode={code} />,
      },
    ];
  }, [code, promotion]);

  useEffect(() => {
    setRoutePaths([
      {
        path: `/${store?.slug}/discount/promotions`,
        name: "Promotions",
      },
      {
        name: "Promotion detail",
      },
    ]);
  }, [setRoutePaths, store?.slug]);

  return (
    <Card
      title={`Promotion ${promotion?.name || ""}`}
      loading={isLoading || isFetching || isRefetching}
      extra={<Button icon={<ReloadOutlined />} onClick={() => refetch()} />}
    >
      <Collapse
        items={collapseItems}
        defaultActiveKey={["general-info", "promotion-codes"]}
      />
    </Card>
  );
};

export default PromotionDetailPage;
