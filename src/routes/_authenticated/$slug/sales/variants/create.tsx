import CreateVariantPage from "@/pages/store/sale/variant/create";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/sales/variants/create"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <CreateVariantPage />;
}
