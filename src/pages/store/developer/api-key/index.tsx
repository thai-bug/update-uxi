import { useGetAPIKeysQuery, useGetStoreDetailQuery } from "@/hooks/store";
import { removeAPIKey } from "@/services/store/store.api";
import { dayjs } from "@/utils/dayjs";
import { DeleteOutlined, PlusCircleOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { Button, Card, message, Table, TableProps, Typography } from "antd";
import { AxiosError } from "axios";
import { useMemo, useState } from "react";
import CreateAPIKeyModal from "./components/CreateAPIKeyModal";

const routeApi = getRouteApi("/_authenticated/$slug/developer/api-keys");

const APIKeyPage = () => {
  const { slug } = routeApi.useParams();
  const [isOpenCerate, setIsOpenCerate] = useState(false);

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const {
    data: apiKeys,
    isLoading,
    refetch,
  } = useGetAPIKeysQuery(
    {
      storeSlug: store?.slug,
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const removeAPIKeyMutation = useMutation({
    mutationFn: removeAPIKey,
    onSuccess: () => {
      message.success("Remove api key successfully");
      refetch();
    },
    onError: (e: AxiosError<{ message: string }>) => {
      message.error(e.response?.data?.message || "Remove api key failed");
    },
  });

  const columns: any[] = useMemo(() => {
    return [
      {
        title: "Webhook URL",
        dataIndex: "webhookUrl",
        render(value: string) {
          return <Typography.Text copyable>{value}</Typography.Text>;
        },
        width: 400,
        fixed: "left",
      },
      {
        title: "API Key",
        dataIndex: "apiKey",
        render(value: string) {
          return <Typography.Text copyable>{value}</Typography.Text>;
        },
      },
      {
        title: "API Secret",
        dataIndex: "apiSecret",
        render(value: string) {
          return <div>{value}</div>;
        },
      },
      {
        title: "Created at",
        dataIndex: "createdAt",
        render(value: string) {
          return dayjs(value).format("hh:mm DD/MM/YYYY");
        },
      },
      {
        dataIndex: "id",
        render(value: string) {
          return (
            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={() => {
                removeAPIKeyMutation.mutate({
                  id: value,
                  storeSlug: store?.slug as string,
                });
              }}
            />
          );
        },
      },
    ];
  }, [removeAPIKeyMutation, store?.slug]);

  return (
    <>
      <Card title="API Keys">
        <div className="mb-2">
          <Button
            icon={<PlusCircleOutlined />}
            disabled={!!apiKeys?.data?.length}
            onClick={() => setIsOpenCerate(true)}
          >
            Create
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={apiKeys?.data || []}
          loading={isLoading}
          scroll={{ x: "max-content" }}
        />
      </Card>

      <CreateAPIKeyModal
        open={isOpenCerate}
        onClose={() => setIsOpenCerate(false)}
        onSuccess={() => {
          refetch();
          setIsOpenCerate(false);
        }}
        storeId={store?.id as string}
      />
    </>
  );
};

export default APIKeyPage;
