import UpdateProductPage from "@/pages/store/sale/product/edit";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/sales/products/$id/edit"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <UpdateProductPage />;
}
