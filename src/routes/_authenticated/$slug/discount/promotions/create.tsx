import CreatePromotionPage from "@/pages/store/discount/promotion/create";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/discount/promotions/create"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <CreatePromotionPage />;
}
