import StoreIntegrationsPage from "@/pages/store/integration";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/$slug/integrations/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <StoreIntegrationsPage />;
}
