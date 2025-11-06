import PromotionDetailPage from "@/pages/store/discount/promotion/detail";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/discount/promotions/$code/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <PromotionDetailPage />;
}
