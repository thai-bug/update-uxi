import InboundRequestListPage from "@/pages/store/fulfillment/inbound-request/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/fulfillment/inbound-requests/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <InboundRequestListPage />;
}
