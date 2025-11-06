import PromotionsListPage from "@/pages/store/discount/promotion/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/discount/promotions/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <PromotionsListPage />;
}
