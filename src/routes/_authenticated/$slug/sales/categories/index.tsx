import CategoriesListPage from "@/pages/store/sale/category/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/sales/categories/")(
  {
    component: RouteComponent,
  }
);

function RouteComponent() {
  return <CategoriesListPage />;
}
