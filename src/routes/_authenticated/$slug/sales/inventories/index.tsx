import ModelsListPage from "@/pages/store/sale/model/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/sales/inventories/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <ModelsListPage />;
}
