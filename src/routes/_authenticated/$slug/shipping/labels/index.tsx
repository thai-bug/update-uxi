import ShippingLabelsListPage from "@/pages/store/shipping/label/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/shipping/labels/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <ShippingLabelsListPage />;
}
