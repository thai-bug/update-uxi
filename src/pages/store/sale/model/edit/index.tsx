import { useGetModelConfigsQuery, useGetModelDetailQuery } from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { getRouteApi } from "@tanstack/react-router";
import { Card, Collapse, CollapseProps, Typography } from "antd";
import { useMemo } from "react";

import ModelConfigsTable from "../../components/ModelConfigsTable";
import UpdateModelGeneralInfo from "./components/UpdateModelGeneralInfo";

const routeApi = getRouteApi(
  "/_authenticated/$slug/sales/inventories/$id/edit"
);

const UpdateModelPage = () => {
  const { slug, id } = routeApi.useParams();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
    enabled: !!slug,
  });

  const { data: model, isLoading } = useGetModelDetailQuery(
    id,
    {
      storeId: store?.id,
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
        key: "general-info",
        label: <Typography.Text strong>General Info</Typography.Text>,
        children: (
          <UpdateModelGeneralInfo
            data={model}
            slug={store?.slug as string}
            onSuccess={refetch}
          />
        ),
      },
      {
        key: "model-configs",
        label: <Typography.Text strong>Model Configs</Typography.Text>,
        children: (
          <ModelConfigsTable
            model={model}
            data={modelConfigs?.data || []}
            slug={slug as string}
            isAddable
            isDeletable
            isEditable
            onAddedSuccess={refetch}
          />
        ),
      },
    ];
  }, [model, modelConfigs?.data, refetch, slug, store?.slug]);

  return (
    <Card loading={isLoading} title={`Update Model ${model?.name || ""}`}>
      <Collapse
        items={collapseItems}
        defaultActiveKey={["general-info", "model-configs"]}
      />
    </Card>
  );
};

export default UpdateModelPage;
