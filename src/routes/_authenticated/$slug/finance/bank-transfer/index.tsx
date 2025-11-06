import { BankTransferListPage } from "@/pages/store/finance/bank-transfer/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/finance/bank-transfer/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <BankTransferListPage />;
}
