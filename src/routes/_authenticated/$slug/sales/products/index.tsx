import ProductsListPage from "@/pages/store/sale/product/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/sales/products/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <ProductsListPage />;
}
