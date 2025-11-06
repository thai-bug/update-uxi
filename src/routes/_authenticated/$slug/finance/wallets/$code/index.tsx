import WalletDetailPage from "@/pages/store/finance/wallet/detail";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/finance/wallets/$code/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <WalletDetailPage />;
}
