import FFMStatusTag from "@/components/helpers/FFMStatusTag";
import { useGetInboundHistoriesQuery } from "@/hooks/fulfillment";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { dayjs } from "@/utils/dayjs";
import { FFMStatus } from "@/utils/enums";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Card, Table, TableProps, Typography } from "antd";
import { useMemo } from "react";

const routeApi = getRouteApi(
  "/_authenticated/$slug/fulfillment/inbound-histories/"
);

const InboundHistoriesPage = () => {
  const { slug } = routeApi.useParams();
  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const { data: inboundHistories, isLoading } = useGetInboundHistoriesQuery(
    {
      storeSlug: store?.slug,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.slug,
    }
  );

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "id",
        dataIndex: "id",
      },
      {
        title: "status",
        dataIndex: "status",
        render(value: FFMStatus) {
          return <FFMStatusTag status={value} />;
        },
      },
      {
        title: "Model",
        dataIndex: "storageLabel",
        key: "model",
        render(value: any) {
          return (
            <Link
              to={`/_authenticated/${slug}/sale/models/${value?.productModel?.id}`}
              target="_blank"
            >
              {value?.productModel?.name}
            </Link>
          );
        },
      },
      {
        title: "Quantity",
        dataIndex: "quantity",
      },
      {
        title: "Storage label",
        dataIndex: "storageLabel",
        key: "storageLabel",
        render(value: any) {
          return (
            <Typography.Link
              href={`/_authenticated/${slug}/fulfillment/storage-labels/${value?.code}`}
              target="_blank"
              copyable
            >
              {value?.code}
            </Typography.Link>
          );
        },
      },
      {
        title: "Created at",
        dataIndex: "createdAt",
        render(value: string) {
          return dayjs(value).format("DD/MM/YYYY HH:mm:ss");
        },
      },
    ];
  }, [slug]);

  return (
    <Card title={<div className="text-lg">Inbound Histories</div>}>
      <Table
        rowKey={"id"}
        loading={isLoading}
        columns={columns}
        dataSource={inboundHistories?.data || []}
      />
    </Card>
  );
};

export default InboundHistoriesPage;
