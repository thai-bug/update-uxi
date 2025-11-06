import InboundRequestDetailPage from "@/pages/store/fulfillment/inbound-request/detail";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/fulfillment/inbound-requests/$code/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <InboundRequestDetailPage />;
}
