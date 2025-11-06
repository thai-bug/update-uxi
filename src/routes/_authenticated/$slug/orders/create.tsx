import CreateOrderPage from "@/pages/store/order/create";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/orders/create")({
  component: RouteComponent,
});

function RouteComponent() {
  return <CreateOrderPage />;
}
