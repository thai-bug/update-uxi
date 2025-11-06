import AttributesListPage from "@/pages/store/sale/attribute/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/sales/attributes/")(
  {
    component: RouteComponent,
  }
);

function RouteComponent() {
  return <AttributesListPage />;
}
