import WalletTransactionsListPage from "@/pages/store/finance/wallet-transaction/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/finance/wallet-transactions/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <WalletTransactionsListPage />;
}
