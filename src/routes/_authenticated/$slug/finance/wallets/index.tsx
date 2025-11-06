import WalletsListPage from "@/pages/store/finance/wallet/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/finance/wallets/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <WalletsListPage />;
}
