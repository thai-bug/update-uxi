import PayoutDetailPage from "@/pages/store/finance/payout/detail";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/finance/payouts/$code/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <PayoutDetailPage />;
}
