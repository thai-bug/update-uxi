import {
  useGetModelConfigsQuery,
  useGetProductOptionsQuery,
  useGetVariantDetailQuery,
} from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { getRouteApi } from "@tanstack/react-router";
import { Button, Card, Collapse, CollapseProps, Typography } from "antd";
import { useMemo, useState } from "react";
import VariantGeneralInfo from "./components/VariantGeneralInfo";
import { EditOutlined } from "@ant-design/icons";
import VariantModelConfigsTable from "./components/VariantModelConfigsTable";
import { BUSINESS_TYPE } from "@/utils/enums";
import { IProduct } from "@/services/sale/product/product.type";
import ProductsTable from "../../product/list/components/ProductsTable";

const routeApi = getRouteApi("/_authenticated/$slug/sales/variants/$id/");

const VariantDetailPage = () => {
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

  const { data: modelConfigs, isLoading: isLoadingModelConfigs } =
    useGetModelConfigsQuery(
      {
        storeId: store?.id,
        variantId: variant?.id,
        isGettingVariant: true,
        isGettingModel: true,
      },
      {
        refetchOnWindowFocus: false,
        enabled: !!store?.id && !!variant?.id,
      }
    );

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    const initItems = [
      {
        key: "1",
        label: <Typography.Text strong>General Info</Typography.Text>,
        children: <VariantGeneralInfo data={variant} slug={store?.slug} />,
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
            <VariantModelConfigsTable
              data={modelConfigs?.data || []}
              loading={isLoadingModelConfigs}
              slug={slug}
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
    isLoadingModelConfigs,
    isLoadingProductOptions,
    modelConfigs?.data,
    productOptions?.data,
    slug,
    store?.businessType,
    store?.slug,
    variant,
  ]);

  return (
    <Card
      loading={isLoading}
      title={
        <div className="flex justify-between items-center">
          <div>
            Variant {variant?.value} ({variant?.attribute?.name})
          </div>

          <Button
            type="link"
            href={`/${slug}/sales/variants/${id}/edit`}
            target="_blank"
            icon={<EditOutlined />}
          />
        </div>
      }
    >
      <Collapse
        items={collapseItems}
        defaultActiveKey={["1", "model-configs", "products"]}
      />
    </Card>
  );
};

export default VariantDetailPage;
