import OrdersListPage from "@/pages/store/order/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/orders/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <OrdersListPage />;
}
