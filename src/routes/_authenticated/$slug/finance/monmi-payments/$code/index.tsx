import MonmiPaymentDetailPage from "@/pages/store/finance/monmi-payment/detail";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/finance/monmi-payments/$code/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <MonmiPaymentDetailPage />;
}
