import { useGetProductDetailQuery } from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { getRouteApi } from "@tanstack/react-router";
import { Card, Collapse, CollapseProps, Typography } from "antd";
import { useEffect, useMemo } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { IProduct } from "@/services/sale/product/product.type";
import UpdateGeneralProductInfo from "./components/UpdateProductGeneralInfo";
import { BUSINESS_TYPE } from "@/utils/enums";
import ProductOptionsTable from "../components/ProductOptionsTable";
import { RoutesState } from "@/states/route.state";
import { useSetRecoilState } from "recoil";
import ProductModelsTable from "../detail/components/ProductModelsTable";

const routeApi = getRouteApi("/_authenticated/$slug/sales/products/$id/edit");

const UpdateProductPage = () => {
  const setRoutesPath = useSetRecoilState(RoutesState);
  const { id, slug } = routeApi.useParams();

  const { data: store } = useGetStoreDetailQuery(slug, {
    refetchOnWindowFocus: false,
  });

  const {
    data: product,
    isLoading,
    refetch,
  } = useGetProductDetailQuery(
    id,
    {
      storeId: store?.id,
      isGettingOptions: true,
      isGettingImages: true,
    },
    {
      enabled: !!store?.id,
      refetchOnWindowFocus: false,
    }
  );

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    const initItems = [
      {
        key: "general-info",
        label: <Typography.Text strong>General Info</Typography.Text>,
        children: <UpdateGeneralProductInfo data={product as IProduct} />,
      },
    ];

    switch (store?.businessType) {
      case BUSINESS_TYPE.RESTAURANT: {
        initItems.push({
          key: "options",
          label: <Typography.Text strong>Options</Typography.Text>,
          children: (
            <ProductOptionsTable
              deletable
              addable
              editable
              product={product as IProduct}
              data={product?.productOptions || []}
              refetch={refetch}
            />
          ),
        });

        break;
      }

      case BUSINESS_TYPE.RETAIL: {
        initItems.push({
          key: "models",
          label: <Typography.Text strong>Models</Typography.Text>,
          children: (
            <ProductModelsTable
              product={product}
              deletable={true}
              addable={true}
            />
          ),
        });

        break;
      }
    }

    return initItems;
  }, [product, refetch, store?.businessType]);

  useEffect(() => {
    setRoutesPath([
      {
        name: "Products",
        path: `/${slug}/sales/products`,
      },
      {
        name: `Edit product ${product?.name}`,
      },
    ]);
  }, [product?.name, setRoutesPath, slug]);

  return (
    <ErrorBoundary fallbackRender={() => <div>Unable to load product.</div>}>
      <Card title={`Update Product ${product?.name || ""}`} loading={isLoading}>
        <Collapse
          items={collapseItems}
          defaultActiveKey={["general-info", "options", "models"]}
        />
      </Card>
    </ErrorBoundary>
  );
};

export default UpdateProductPage;
