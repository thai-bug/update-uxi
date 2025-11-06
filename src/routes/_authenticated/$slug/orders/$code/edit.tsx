import EditOrderPage from "@/pages/store/order/edit";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/orders/$code/edit")(
  {
    component: RouteComponent,
  }
);

function RouteComponent() {
  return <EditOrderPage />;
}
