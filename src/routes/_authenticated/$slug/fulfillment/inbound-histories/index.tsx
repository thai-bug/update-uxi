import InboundHistoriesPage from "@/pages/store/fulfillment/inbound-history/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/fulfillment/inbound-histories/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <InboundHistoriesPage />;
}
