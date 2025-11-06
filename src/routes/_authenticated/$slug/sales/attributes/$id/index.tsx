import AttributeDetailPage from "@/pages/store/sale/attribute/detail";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/sales/attributes/$id/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <AttributeDetailPage />;
}
