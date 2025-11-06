import PayoutsListPage from "@/pages/store/finance/payout/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/finance/payouts/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <PayoutsListPage />;
}
