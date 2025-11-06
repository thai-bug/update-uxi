import BalancePage from "@/pages/store/finance/balance";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/finance/balance/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <BalancePage />;
}
