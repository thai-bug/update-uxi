import IntegrationResultPage from "@/pages/integrations/IntegrationResultPage";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/integrations/$platform")({
  component: RouteComponent,
});

function RouteComponent() {
  return <IntegrationResultPage />;
}
