import UpdateModelPage from "@/pages/store/sale/model/edit";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/sales/inventories/$id/edit"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <UpdateModelPage />;
}
