import { useGetAttributeDetailQuery, useGetVariantsQuery } from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { getRouteApi } from "@tanstack/react-router";
import { Button, Card, Collapse, CollapseProps, Typography } from "antd";
import { useMemo } from "react";
import AttributeGeneralInfo from "./components/AttributeGeneralInfo";

import { EditOutlined } from "@ant-design/icons";
import VariantsListTable from "../../components/VariantsListTable";

const routeApi = getRouteApi("/_authenticated/$slug/sales/attributes/$id/");

const AttributeDetailPage = () => {
  const { slug, id } = routeApi.useParams();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const { data: attribute, isLoading } = useGetAttributeDetailQuery(
    id,
    {
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const {
    data: variants,
    isLoading: isLoadingVariants,
    refetch,
  } = useGetVariantsQuery(
    {
      attributeId: attribute?.id,
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!attribute?.id,
    }
  );

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    return [
      {
        key: "1",
        label: <Typography.Text strong>General Info</Typography.Text>,
        children: <AttributeGeneralInfo data={attribute} slug={store?.slug} />,
      },
      {
        key: "2",
        label: <Typography.Text strong>Options</Typography.Text>,
        children: (
          <VariantsListTable
            data={variants?.data}
            loading={isLoadingVariants}
            slug={slug}
            onReload={refetch}
          />
        ),
      },
    ];
  }, [
    attribute,
    store?.slug,
    variants?.data,
    isLoadingVariants,
    slug,
    refetch,
  ]);

  return (
    <Card
      loading={isLoading}
      title={
        <div className="flex justify-between items-center">
          <div>Attribute {attribute?.name}</div>
          <Button
            type="link"
            href={`/${slug}/sales/attributes/${id}/edit`}
            target="_blank"
            icon={<EditOutlined />}
          />
        </div>
      }
    >
      <Collapse items={collapseItems} defaultActiveKey={["1", "2"]} />
    </Card>
  );
};

export default AttributeDetailPage;
