import ModelDetailPage from "@/pages/store/sale/model/detail";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/sales/inventories/$id/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <ModelDetailPage />;
}
