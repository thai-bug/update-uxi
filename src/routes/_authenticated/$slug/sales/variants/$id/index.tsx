import VariantDetailPage from "@/pages/store/sale/variant/detail";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/sales/variants/$id/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <VariantDetailPage />;
}
