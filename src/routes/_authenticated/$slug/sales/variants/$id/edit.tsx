import UpdateVariantPage from "@/pages/store/sale/variant/edit";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/sales/variants/$id/edit"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <UpdateVariantPage />;
}
