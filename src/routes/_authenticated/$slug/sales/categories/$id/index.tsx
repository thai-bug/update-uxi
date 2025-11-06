import CategoryDetailPage from "@/pages/store/sale/category/detail";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/sales/categories/$id/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <CategoryDetailPage />;
}
