import VariantsListPage from "@/pages/store/sale/variant/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/sales/variants/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <VariantsListPage />;
}
