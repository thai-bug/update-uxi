import {
  useGetModelConfigsQuery,
  useGetProductOptionsQuery,
  useGetVariantDetailQuery,
} from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { getRouteApi } from "@tanstack/react-router";
import { Card, Collapse, CollapseProps, Typography } from "antd";
import { useMemo, useState } from "react";
import UpdateVariantGeneralInfo from "./components/UpdateVariantGeneralInfo";
import ModelConfigsTable from "../../components/ModelConfigsTable";
import { BUSINESS_TYPE } from "@/utils/enums";
import { IProduct } from "@/services/sale/product/product.type";
import ProductsTable from "../../product/list/components/ProductsTable";

const routeApi = getRouteApi("/_authenticated/$slug/sales/variants/$id/edit");

const UpdateVariantPage = () => {
  const { slug, id } = routeApi.useParams();
  const [queries, setQueries] = useState({
    page: 1,
    pageSize: 10,
    storeSlug: slug,
    variantId: id,
  });

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const { data: variant, isLoading } = useGetVariantDetailQuery(
    id,
    {
      storeId: store?.id,
    },
    {
      refetchOnWindowFocus: false,
      enabled: !!store?.id,
    }
  );

  const { data: productOptions, isLoading: isLoadingProductOptions } =
    useGetProductOptionsQuery(queries, {
      refetchOnWindowFocus: false,
      enabled:
        !!store?.id &&
        !!variant?.id &&
        [BUSINESS_TYPE.RESTAURANT].includes(store?.businessType),
    });

  const { data: modelConfigs, refetch } = useGetModelConfigsQuery(
    {
      storeId: store?.id,
      variantId: variant?.id,
      isGettingVariant: true,
      isGettingModel: true,
    },
    {
      refetchOnWindowFocus: false,
      enabled:
        !!store?.id &&
        !!variant?.id &&
        [BUSINESS_TYPE.FULFILLMENT, BUSINESS_TYPE.RETAIL].includes(
          store?.businessType
        ),
    }
  );

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    const initItems = [
      {
        key: "1",
        label: <Typography.Text strong>General Info</Typography.Text>,
        children: <UpdateVariantGeneralInfo store={store} data={variant} />,
      },
    ];

    switch (store?.businessType) {
      case BUSINESS_TYPE.GROCERY:
      case BUSINESS_TYPE.RETAIL:
      case BUSINESS_TYPE.FULFILLMENT:
        initItems.push({
          key: "model-configs",
          label: <Typography.Text strong>Model configs</Typography.Text>,
          children: (
            <ModelConfigsTable
              data={modelConfigs?.data || []}
              slug={slug as string}
              isAddable
              isDeletable
              onAddedSuccess={refetch}
              addText="Add Model"
            />
          ),
        });

        break;

      case BUSINESS_TYPE.RESTAURANT:
        initItems.push({
          key: "products",
          label: <Typography.Text strong>Products</Typography.Text>,
          children: (
            <ProductsTable
              data={
                productOptions?.data?.map((item) => item.product as IProduct) ||
                []
              }
              isLoading={isLoadingProductOptions}
              pagination={{
                onChange(page, pageSize) {
                  setQueries((prev) => ({
                    ...prev,
                    page,
                    pageSize,
                  }));
                },
              }}
            />
          ),
        });

        break;
    }

    return initItems;
  }, [
    isLoadingProductOptions,
    modelConfigs?.data,
    productOptions?.data,
    refetch,
    slug,
    store,
    variant,
  ]);

  return (
    <Card
      title={`Update Variant ${variant?.value} ${
        variant?.unit ? `(${variant?.unit})` : ""
      }`}
      loading={isLoading}
    >
      <Collapse
        items={collapseItems}
        defaultActiveKey={["1", "model-configs", "products"]}
      />
    </Card>
  );
};

export default UpdateVariantPage;
