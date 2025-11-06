import OrderDetailPage from "@/pages/store/order/detail";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/orders/$code/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <OrderDetailPage />;
}
