import MonmiPODPage from "@/pages/store/integration/monmi-pod";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/integrations/monmi-pod/"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <MonmiPODPage />;
}
