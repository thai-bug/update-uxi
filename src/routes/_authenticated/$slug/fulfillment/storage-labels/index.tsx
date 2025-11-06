import StorageLabelsListPage from "@/pages/store/fulfillment/storage-label/list";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/fulfillment/storage-labels/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <StorageLabelsListPage />;
}
