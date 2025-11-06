import AddProductPage from "@/pages/store/sale/product/create";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/sales/products/create"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <AddProductPage />;
}
