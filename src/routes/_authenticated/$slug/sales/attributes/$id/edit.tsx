import UpdateAttributePage from "@/pages/store/sale/attribute/edit";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/sales/attributes/$id/edit"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <UpdateAttributePage />;
}
