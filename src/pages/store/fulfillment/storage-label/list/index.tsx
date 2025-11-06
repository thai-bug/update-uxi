import FFMStatusTag from "@/components/helpers/FFMStatusTag";
import { useGetStorageLabelsQuery } from "@/hooks/fulfillment";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { dayjs } from "@/utils/dayjs";
import { FFMStatus } from "@/utils/enums";
import { getRouteApi } from "@tanstack/react-router";
import { Card, Table, TableProps, Typography } from "antd";
import { useMemo } from "react";

const routeApi = getRouteApi(
  "/_authenticated/$slug/fulfillment/storage-labels/"
);

const StorageLabelsListPage = () => {
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const { data: storageLabels, isLoading } = useGetStorageLabelsQuery(
    { ...queries, storeSlug: store?.slug, isGettingModel: true },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.slug,
    }
  );

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "code",
        dataIndex: "code",
        render(value: string) {
          return (
            <Typography.Link
              href={`/${slug}/fulfillment/storage-labels/${value}`}
              copyable
              target="_blank"
            >
              {value}
            </Typography.Link>
          );
        },
      },
      {
        title: "Remained quantity",
        dataIndex: "quantity",
      },
      {
        title: "Model",
        dataIndex: "productModel",
        render(value: any) {
          return (
            <Typography.Link
              href={`/${slug}/sale/models/${value?.id}`}
              copyable
              target="_blank"
            >
              {value?.name}
            </Typography.Link>
          );
        },
      },
      {
        title: "Status",
        dataIndex: "status",
        render(value: FFMStatus) {
          return <FFMStatusTag status={value} />;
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
    <Card title="Storage Labels">
      <Table
        rowKey={"id"}
        columns={columns}
        loading={isLoading}
        dataSource={storageLabels?.data || []}
        pagination={{
          current: queries.page,
          pageSize: queries.limit,
          total: storageLabels?.total,
          onChange: (page, pageSize) => {
            navigate({
              search: {
                ...queries,
                page,
                limit: pageSize,
              },
            });
          },
        }}
      />
    </Card>
  );
};

export default StorageLabelsListPage;
