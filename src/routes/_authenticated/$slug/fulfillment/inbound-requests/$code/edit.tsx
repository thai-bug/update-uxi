import EditInboundRequestPage from "@/pages/store/fulfillment/inbound-request/edit";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/fulfillment/inbound-requests/$code/edit"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <EditInboundRequestPage />;
}
