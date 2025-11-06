import { useGetInboundRequestDetailQuery } from "@/hooks/fulfillment";
import { getRouteApi } from "@tanstack/react-router";
import { Card, Collapse, Typography } from "antd";
import InboundRequestItemsListTable from "../components/InboundRequestItemsListTable";
import { useMemo } from "react";
import EditInboundRequestGeneralInfo from "./components/EditInboundRequestGeneralInfo";

const routeApi = getRouteApi(
  "/_authenticated/$slug/fulfillment/inbound-requests/$code/edit"
);

const EditInboundRequestPage = () => {
  const { code, slug } = routeApi.useParams();

  const {
    data: inboundRequest,
    isLoading,
    refetch,
  } = useGetInboundRequestDetailQuery(
    { code, storeSlug: slug },
    {
      refetchOnWindowFocus: false,
    }
  );

  const items = useMemo(() => {
    return [
      {
        key: "1",
        label: <Typography.Text strong>General Info</Typography.Text>,
        children: <EditInboundRequestGeneralInfo data={inboundRequest} />,
      },
      {
        key: "2",
        label: <Typography.Text strong>Items</Typography.Text>,
        children: (
          <InboundRequestItemsListTable
            data={inboundRequest?.items}
            inboundRequest={inboundRequest}
            isAddable
            isDeletable
            isEditable
            refetch={refetch}
          />
        ),
      },
    ];
  }, [inboundRequest, refetch]);

  return (
    <Card
      title={`Edit Inbound request ${!isLoading ? inboundRequest?.code : ""}`}
      loading={isLoading}
    >
      <Collapse items={items} defaultActiveKey={["1", "2"]} />
    </Card>
  );
};

export default EditInboundRequestPage;
