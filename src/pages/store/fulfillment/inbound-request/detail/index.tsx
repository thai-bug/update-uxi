import { useGetInboundRequestDetailQuery } from "@/hooks/fulfillment";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Card, Collapse, CollapseProps, Typography } from "antd";
import InboundRequestItemsListTable from "../components/InboundRequestItemsListTable";
import { useMemo } from "react";
import InboundRequestGeneralInfo from "./components/InboundRequestGeneralInfo";

const routeApi = getRouteApi(
  "/_authenticated/$slug/fulfillment/inbound-requests/$code/"
);

const InboundRequestDetailPage = () => {
  const { code, slug } = routeApi.useParams();

  const { data: inboundRequest, isLoading } = useGetInboundRequestDetailQuery(
    { code, storeSlug: slug },
    {
      refetchOnWindowFocus: false,
    }
  );

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    return [
      {
        key: "1",
        label: <Typography.Text strong>General Info</Typography.Text>,
        children: <InboundRequestGeneralInfo data={inboundRequest} />,
      },
      {
        key: "2",
        label: <Typography.Text strong>Items</Typography.Text>,
        children: (
          <InboundRequestItemsListTable
            inboundRequest={inboundRequest}
            data={inboundRequest?.items}
          />
        ),
      },
    ];
  }, [inboundRequest]);

  return (
    <Card
      title={
        <div className="flex justify-between">
          <div>Inbound request {inboundRequest && inboundRequest?.code}</div>
          <Link
            to={`/${slug}/fulfillment/inbound-requests/${code}/edit`}
            target="_blank"
          >
            Edit
          </Link>
        </div>
      }
      loading={isLoading}
    >
      <Collapse items={collapseItems} defaultActiveKey={["1", "2"]} />
    </Card>
  );
};

export default InboundRequestDetailPage;
