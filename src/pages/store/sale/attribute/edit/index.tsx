import { useGetVariantsQuery, useGetAttributeDetailQuery } from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { getRouteApi } from "@tanstack/react-router";
import { Card, Collapse, CollapseProps, Typography } from "antd";
import { useMemo } from "react";
import VariantsListTable from "../../components/VariantsListTable";
import UpdateAttributeGeneralInfo from "./components/UpdateAttributeGeneralInfo";

const routeApi = getRouteApi("/_authenticated/$slug/sales/attributes/$id/edit");

const UpdateAttributePage = () => {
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
        children: <UpdateAttributeGeneralInfo store={store} data={attribute} />,
      },
      {
        key: "2",
        label: <Typography.Text strong>Variants</Typography.Text>,
        children: (
          <VariantsListTable
            onReload={refetch}
            data={variants?.data}
            loading={isLoadingVariants}
            slug={slug}
            attribute={attribute}
            isDeletable
            isAddable
          />
        ),
      },
    ];
  }, [isLoadingVariants, variants?.data, refetch, slug, store, attribute]);

  return (
    <Card title={`Update Attribute ${attribute?.name}`} loading={isLoading}>
      <Collapse items={collapseItems} defaultActiveKey={["1", "2"]} />
    </Card>
  );
};

export default UpdateAttributePage;
