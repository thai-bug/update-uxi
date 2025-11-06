import UpdateCategoryPage from "@/pages/store/sale/category/edit";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/sales/categories/$id/edit"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <UpdateCategoryPage />;
}
