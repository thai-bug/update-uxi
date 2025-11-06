import ProductDetailPage from "@/pages/store/sale/product/detail";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/sales/products/$id/"
)({
  component: () => <ProductDetailPage />,
});
