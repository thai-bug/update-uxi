import CreatePromotionCodePage from "@/pages/store/discount/promotion-code/create";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/discount/promotion-codes/create"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <CreatePromotionCodePage />;
}
