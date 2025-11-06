import LabelDetailPage from "@/pages/store/shipping/label/detail";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/shipping/labels/$code/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <LabelDetailPage />;
}
