import CatalogDetailPage from "@/pages/store/integration/monmi-pod/catalogs/CatalogDetailPage";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/$slug/integrations/monmi-pod/catalogs/$id"
)({
  component: RouteComponent,
});

function RouteComponent() {
  return <CatalogDetailPage />;
}
