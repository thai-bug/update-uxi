import { useGetModelConfigsQuery, useGetModelDetailQuery } from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Card, Collapse, CollapseProps, Typography } from "antd";
import { useMemo } from "react";
import ModelGeneralInfo from "./components/ModelGeneralInfo";
import ModelConfigsTable from "../../components/ModelConfigsTable";
import { EditOutlined } from "@ant-design/icons";
import ModelStorageLabels from "./components/ModelStorageLabels";
import { IModel } from "@/services/sale/model/model.type";
import ModelStorageLabelHistories from "./components/ModelStorageLabelHistories";

const routeApi = getRouteApi("/_authenticated/$slug/sales/inventories/$id/");

const ModelDetailPage = () => {
  const { slug, id } = routeApi.useParams();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,

    enabled: !!slug,
  });

  const { data: model, isLoading } = useGetModelDetailQuery(
    id,
    {
      storeId: store?.id,
      isGettingConfigs: false,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const { data: modelConfigs, refetch } = useGetModelConfigsQuery(
    {
      storeId: store?.id,
      modelId: model?.id,
      isGettingVariant: true,
      isGettingModel: true,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id && !!model?.id,
    }
  );

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    return [
      {
        key: "1",
        label: <Typography.Text strong>General Info</Typography.Text>,
        children: (
          <ModelGeneralInfo model={model} slug={store?.slug as string} />
        ),
      },
      {
        key: "2",
        label: <Typography.Text strong>Model Configs</Typography.Text>,
        children: (
          <ModelConfigsTable
            data={modelConfigs?.data || []}
            slug={store?.slug as string}
            onReload={refetch}
          />
        ),
      },
      {
        key: "3",
        label: <Typography.Text strong>Storage Labels</Typography.Text>,
        children: <ModelStorageLabels data={model as IModel} />,
      },
      {
        key: "4",
        label: (
          <Typography.Text strong>Storage Label Histories</Typography.Text>
        ),
        children: <ModelStorageLabelHistories data={model as IModel} />,
      },
    ];
  }, [model, modelConfigs?.data, refetch, store?.slug]);

  return (
    <Card
      loading={isLoading}
      title={
        <div className="flex items-center justify-between">
          <div>Model {model?.name}</div>
          <Link
            to={`/$slug/sales/inventories/$id/edit`}
            params={{
              slug: store?.slug,
              id: model?.id,
            }}
          >
            <EditOutlined />
          </Link>
        </div>
      }
    >
      <Collapse items={collapseItems} defaultActiveKey={["1", "2", "3", "4"]} />
    </Card>
  );
};

export default ModelDetailPage;
