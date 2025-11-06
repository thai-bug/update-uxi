import CreateLabelPage from "@/pages/store/shipping/label/create";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/shipping/labels/create"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <CreateLabelPage />;
}
