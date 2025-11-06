import { useGetProductDetailQuery } from "@/hooks/sale";
import { useGetStoreDetailQuery } from "@/hooks/store";
import { getRouteApi, Link } from "@tanstack/react-router";
import {
  Button,
  Card,
  Collapse,
  CollapseProps,
  message,
  Popconfirm,
  Typography,
} from "antd";
import { ErrorBoundary } from "react-error-boundary";
import ProductModelsTable from "./components/ProductModelsTable";
import { useEffect, useMemo } from "react";
import ProductGeneralInfo from "./components/ProductGeneralInfo";
import ProductImages from "./components/ProductImages";
import { BUSINESS_TYPE } from "@/utils/enums";
import { IProduct } from "@/services/sale/product/product.type";
import ProductOptionsTable from "../components/ProductOptionsTable";
import { RoutesState } from "@/states/route.state";
import { useSetRecoilState } from "recoil";
import {
  DeleteOutlined,
  EditOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { deleteProduct } from "@/services/sale/product/product.api";

const routeApi = getRouteApi("/_authenticated/$slug/sales/products/$id/");

const ProductDetailPage = () => {
  const navigate = routeApi.useNavigate();
  const setRoutesPath = useSetRecoilState(RoutesState);
  const { slug, id } = routeApi.useParams();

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
    }
  );

  const removeProductMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      navigate({
        to: "/$slug/sales/products",
      });
    },
    onError(e: any) {
      message.error(e?.response?.data?.message || "Delete product failed");
    },
  });

  const collapseItems: CollapseProps["items"] = useMemo(() => {
    const initItems = [
      {
        key: "general-info",
        label: <Typography.Text strong>General Info</Typography.Text>,
        children: <ProductGeneralInfo data={product} slug={store?.slug} />,
      },
      {
        key: "images",
        label: <Typography.Text strong>Images</Typography.Text>,
        children: <ProductImages data={product} />,
      },
    ];

    switch (store?.businessType) {
      case BUSINESS_TYPE.FULFILLMENT:
      case BUSINESS_TYPE.RETAIL:
      case BUSINESS_TYPE.GROCERY:
        initItems.push({
          key: "models",
          label: <Typography.Text strong>Models</Typography.Text>,
          children: <ProductModelsTable product={product} />,
        });

        break;

      case BUSINESS_TYPE.RESTAURANT:
        initItems.push({
          key: "options",
          label: <Typography.Text strong>Options</Typography.Text>,
          children: (
            <ProductOptionsTable
              product={product as IProduct}
              data={product?.productOptions || []}
            />
          ),
        });

        break;
    }

    return initItems;
  }, [product, store?.businessType, store?.slug]);

  useEffect(() => {
    setRoutesPath([
      {
        name: "Products",
        path: `/${slug}/sales/products`,
      },
      {
        name: `${product?.name}`,
      },
    ]);
  }, [product?.name, setRoutesPath, slug]);

  return (
    <ErrorBoundary fallbackRender={() => <div>Unable to load product.</div>}>
      <Card
        loading={isLoading}
        title={
          <Typography.Text strong>
            Product {product?.name || ""}
          </Typography.Text>
        }
        extra={
          <div className="flex justify-between gap-2">
            <Link to={`/$slug/sales/products/${id}/edit`}>
              <Button size="middle" icon={<EditOutlined />} type="primary">
                Edit
              </Button>
            </Link>

            <Popconfirm
              title={
                <span>
                  Are you sure you want to delete product
                  <Typography.Text strong> {product?.name} </Typography.Text>
                </span>
              }
              onConfirm={() => {
                removeProductMutation.mutate({
                  id: product?.id as string,
                  options: {
                    storeId: store?.id,
                  },
                });
              }}
              okText="Yes"
            >
              <Button
                size="middle"
                icon={<DeleteOutlined />}
                loading={removeProductMutation.isPending}
                danger
              />
            </Popconfirm>
            <Button
              size="middle"
              icon={<ReloadOutlined />}
              onClick={() => refetch()}
            />
          </div>
        }
      >
        <Collapse
          items={collapseItems}
          defaultActiveKey={["general-info", "images", "models", "options"]}
        />
      </Card>
    </ErrorBoundary>
  );
};

export default ProductDetailPage;
