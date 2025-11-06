import { useGetShippingLabelQuery } from "@/hooks/shipping";
import { ReloadOutlined } from "@ant-design/icons";
import { getRouteApi } from "@tanstack/react-router";
import { Button, Card, Collapse, CollapseProps, Typography } from "antd";
import { useMemo } from "react";
import ShippingLabelGeneralInfo from "./components/ShippingLabelGeneralInfo";
import ShippingInfo from "./components/ShippingInfo";

const routeApi = getRouteApi("/_authenticated/$slug/shipping/labels/$code/");

const LabelDetailPage = () => {
  const { code, slug } = routeApi.useParams();

  const {
    data: label,
    isLoading,
    isFetching,
    isRefetching,
    refetch,
  } = useGetShippingLabelQuery(
    code,
    {
      storeSlug: slug,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!code && !!slug,
    }
  );

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    const init: CollapseProps["items"] = [
      {
        key: "general-info",
        label: <Typography.Text strong>General info</Typography.Text>,
        children: <ShippingLabelGeneralInfo data={label} refetch={refetch} />,
      },
      {
        key: "shipping-info",
        label: (
          <span>
            <Typography.Text strong>Shipping info</Typography.Text>
          </span>
        ),
        children: <ShippingInfo data={label} />,
      },
    ];

    return init;
  }, [label, refetch]);

  return (
    <Card
      title={`Shipping label ${label?.code || ""}`}
      loading={isLoading}
      extra={
        <Button
          size="small"
          onClick={() => refetch()}
          icon={<ReloadOutlined />}
          loading={isRefetching || isFetching}
        />
      }
    >
      <Collapse
        items={collapseItems}
        defaultActiveKey={["general-info", "shipping-info"]}
      />
    </Card>
  );
};

export default LabelDetailPage;
