import PromotionCodesListPage from "@/pages/store/discount/promotion-code/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/discount/promotion-codes/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <PromotionCodesListPage />;
}
