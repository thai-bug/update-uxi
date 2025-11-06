import { useGetInboundRequestsQuery } from "@/hooks/fulfillment";
import { getRouteApi } from "@tanstack/react-router";
import { Button, Card, Input, message, TableProps, Typography } from "antd";
import { useCallback, useMemo } from "react";
import { PlusCircleOutlined, ReloadOutlined } from "@ant-design/icons";
import { dayjs } from "@/utils/dayjs";
import FFMStatusTag from "@/components/helpers/FFMStatusTag";
import { useMutation } from "@tanstack/react-query";
import { createInboundRequest } from "@/services/fulfillment/inbound-requests/inbound-request.api";
import InboundRequestListTable from "./components/InboundRequestListTable";

const routeApi = getRouteApi(
  "/_authenticated/$slug/fulfillment/inbound-requests/"
);

const InboundRequestListPage = () => {
  const { slug } = routeApi.useParams();
  const queries: any = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const { data, isLoading, refetch } = useGetInboundRequestsQuery(
    {
      storeSlug: slug,
    },
    {
      enabled: !!slug,
    }
  );

  const columns: TableProps["columns"] = useMemo(() => {
    return [
      {
        title: "Code",
        dataIndex: "code",
        render(value: string) {
          return (
            <Typography.Link
              href={`/${slug}/fulfillment/inbound-requests/${value}`}
              copyable
              target="_blank"
            >
              {value}
            </Typography.Link>
          );
        },
      },
      {
        title: "Status",
        dataIndex: "status",
        render(value: number) {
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

  const createInboundRequestMutation = useMutation({
    mutationFn: createInboundRequest,
    onSuccess() {
      message.success("Create stock in successfully");
      refetch();
    },
    onError(error: any) {
      message.error(error.response?.data?.message || "Create stock in failed");
    },
  });

  const handleCreateInboundRequest = useCallback(() => {
    const request = {
      storeSlug: slug,
    };

    createInboundRequestMutation.mutate(request);
  }, [createInboundRequestMutation, slug]);

  return (
    <>
      <Card title="Inbound Requests" loading={isLoading}>
        <div className="flex justify-between">
          <Button
            icon={<PlusCircleOutlined />}
            onClick={handleCreateInboundRequest}
            loading={createInboundRequestMutation.isPending}
          >
            Create Inbound request
          </Button>
          <div className="flex justify-end my-2 gap-2">
            <Input.Search
              className=" w-1/3"
              placeholder={"Search"}
              onSearch={(value) => {
                navigate({ search: { ...queries, search: value } });
              }}
              defaultValue={queries.search}
            />
            <Button onClick={() => refetch()} icon={<ReloadOutlined />} />
          </div>
        </div>

        <InboundRequestListTable
          data={data?.data}
          columns={columns}
          pagination={{
            total: data?.total,
            onChange(page, pageSize) {
              navigate({
                search: {
                  ...queries,
                  page,
                  limit: pageSize,
                },
              });
            },
            onShowSizeChange(_, size) {
              navigate({
                search: {
                  ...queries,
                  page: 1,
                  limit: size,
                },
              });
            },
          }}
        />
      </Card>
    </>
  );
};

export default InboundRequestListPage;
